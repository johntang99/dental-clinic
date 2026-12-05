import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuid } from 'uuid';
import { Resend } from 'resend';
import { getRequestSiteId, loadContent } from '@/lib/content';
import { addBooking, loadBookingSettings } from '@/lib/booking/storage';
import { locales } from '@/lib/i18n';
import type { BookingRecord, Locale } from '@/lib/types';
import type { SgLocation, SgSiteInfo } from '@/lib/signature/types';

/**
 * Booking *request* (signature skin): the patient picks a clinic, a date and a
 * time window; the clinic calls back to confirm. Stored in the same bookings
 * table as slot bookings (service_type "request", extras in `details`), so it
 * shows in Admin > Bookings. Emails: confirmation to the patient, notice to
 * Booking Settings > notification emails plus the clinic's own email.
 */

const clean = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function fill(template: string | undefined, values: Record<string, string>) {
  return (template || '').replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');
}

export async function POST(request: NextRequest) {
  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
  }

  // Honeypot: real visitors never fill the hidden "website" field.
  if (clean(payload.website)) return NextResponse.json({ ok: true });

  const locale = (locales.includes(payload.locale as Locale) ? payload.locale : 'zh') as Locale;
  const name = clean(payload.name, 120);
  const phone = clean(payload.phone, 40);
  const email = clean(payload.email, 160);
  const date = clean(payload.date, 10);
  if (!name || !phone || !EMAIL_RE.test(email) || !DATE_RE.test(date)) {
    return NextResponse.json({ message: 'Missing or invalid fields' }, { status: 400 });
  }

  const siteId = await getRequestSiteId();
  const [siteInfo, bookPage, settings] = await Promise.all([
    loadContent<SgSiteInfo>(siteId, locale, 'site.json'),
    loadContent<{ form?: Record<string, string> }>(siteId, locale, 'pages/book.json'),
    loadBookingSettings(siteId),
  ]);
  const locations = siteInfo?.locations || [];
  const clinic: SgLocation | undefined =
    locations.find((l) => l.id === clean(payload.clinic, 40)) || locations[0];
  if (!clinic) {
    return NextResponse.json({ message: 'No clinic configured' }, { status: 400 });
  }

  const service = clean(payload.service, 80) || 'Consultation';
  const time = clean(payload.time, 60);
  const now = new Date().toISOString();
  const booking: BookingRecord = {
    id: uuid(),
    siteId,
    serviceId: service,
    serviceType: 'request' as BookingRecord['serviceType'],
    date,
    time: time || '-',
    durationMinutes: 0,
    name,
    phone,
    email,
    note: clean(payload.note, 2000) || undefined,
    details: {
      kind: 'request',
      clinicId: clinic.id,
      clinicName: clinic.name,
      service,
      timeWindow: time,
      language: clean(payload.language, 40),
      insurance: clean(payload.insurance, 60),
      visit: clean(payload.visit, 40),
      locale,
    },
    status: 'confirmed',
    createdAt: now,
    updatedAt: now,
  };

  try {
    await addBooking(siteId, booking);
  } catch (error) {
    console.error('booking request save failed:', error);
    return NextResponse.json({ message: 'Could not save request' }, { status: 500 });
  }

  await sendEmails({
    booking,
    clinic,
    form: bookPage?.form || {},
    adminRecipients: [
      ...(settings?.notificationEmails || []),
      ...(clinic.email ? [clinic.email] : []),
    ].filter((v, i, a) => v && a.indexOf(v) === i),
  });

  return NextResponse.json({ ok: true, id: booking.id });
}

async function sendEmails({
  booking,
  clinic,
  form,
  adminRecipients,
}: {
  booking: BookingRecord;
  clinic: SgLocation;
  form: Record<string, string>;
  adminRecipients: string[];
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!apiKey || !from) {
    console.warn('Resend not configured; booking request saved without email.');
    return;
  }
  const resend = new Resend(apiKey);
  // RESEND_FROM is shared by every site ("Name <address>"). Keep its verified
  // address but show the clinic the patient booked as the sender name.
  const address = from.match(/<([^>]+)>/)?.[1] || from.trim();
  const senderName = (clinic.brand || clinic.name || '').replace(/["<>]/g, '').trim();
  const sender = senderName ? `${senderName} <${address}>` : from;
  const d = booking.details as Record<string, string>;
  const values = { name: booking.name, clinic: clinic.name, phone: clinic.phone || '', date: booking.date, time: d.timeWindow };
  const rows: Array<[string | undefined, string | undefined]> = [
    [form.clinicLabel, `${clinic.name}${clinic.brand ? ` (${clinic.brand})` : ''} · ${clinic.addressFull || ''}`],
    [form.serviceLabel, d.service],
    [form.dateLabel, booking.date],
    [form.timeLabel, d.timeWindow],
    [form.languageLabel, d.language],
    [form.nameLabel, booking.name],
    [form.phoneLabel, booking.phone],
    [form.emailLabel, booking.email],
    [form.insuranceLabel, d.insurance],
    [form.newLabel, d.visit],
    [form.noteLabel, booking.note],
  ];
  const details = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k || ''}: ${v}`)
    .join('\n');
  const patientText = `${fill(form.emailIntro, values)}\n\n${details}\n\n${form.emailSignoff || ''}\n${clinic.name} · ${clinic.phone || ''}`;
  const subject = fill(form.emailSubject, values) || `Booking request · ${clinic.name}`;

  try {
    await resend.emails.send({ from: sender, to: booking.email, subject, text: patientText });
  } catch (error) {
    console.warn('Booking request patient email failed:', error);
  }
  if (adminRecipients.length) {
    try {
      await resend.emails.send({
        from: sender,
        to: adminRecipients,
        reply_to: booking.email,
        subject: `[New booking request] ${clinic.name} · ${booking.date} ${d.timeWindow || ''} · ${booking.name}`,
        text: `New booking request from the website.\n\n${details}\n\nBooking ID: ${booking.id}`,
      });
    } catch (error) {
      console.warn('Booking request clinic email failed:', error);
    }
  }
}
