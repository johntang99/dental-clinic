'use client';

import { useMemo, useState } from 'react';
import { Ic } from './Icons';

type Form = Record<string, any>;

function fill(template: string | undefined, values: Record<string, string>) {
  return (template || '').replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');
}

/**
 * Booking request form from the prototype (#booking), plus email. Posts to
 * /api/booking/request, which stores the request and emails the patient and
 * the clinic. The clinic calls back to confirm the exact time.
 */
export default function BookingForm({
  locale,
  form,
  clinics,
  initialClinic,
}: {
  locale: string;
  form: Form;
  clinics: Array<{ id: string; name: string; label: string }>;
  initialClinic?: string;
}) {
  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);
  const [clinic, setClinic] = useState(
    clinics.some((c) => c.id === initialClinic) ? (initialClinic as string) : clinics[0]?.id || ''
  );
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    if (!data.name?.trim() || !data.phone?.trim() || !data.email?.trim() || !data.date) {
      setState('error');
      setMessage(form.requiredText || '');
      return;
    }
    setState('sending');
    try {
      const res = await fetch('/api/booking/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, clinic, locale }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const clinicName = clinics.find((c) => c.id === clinic)?.name || '';
      setMessage(
        fill(form.successText, {
          name: data.name,
          clinic: clinicName,
          date: data.date,
          time: data.time,
          email: data.email,
          phone: data.phone,
        })
      );
      setState('done');
    } catch {
      setState('error');
      setMessage(form.errorText || 'Error');
    }
  }

  if (state === 'done') {
    return (
      <div className="ok" role="status">
        <h3>{form.successTitle}</h3>
        <p>{message}</p>
      </div>
    );
  }

  const opts = (list?: string[]) => (list || []).map((o) => <option key={o}>{o}</option>);

  return (
    <form className="bk" onSubmit={onSubmit} noValidate>
      <div className="full">
        <b style={{ display: 'block', marginBottom: 8 }}>{form.clinicLabel}</b>
        <div className="seg">
          {clinics.map((c) => (
            <label key={c.id}>
              <input type="radio" name="clinicChoice" value={c.id} checked={clinic === c.id} onChange={() => setClinic(c.id)} />
              <span>
                <b>{c.name}</b>
                <br />
                <small className="mute">{c.label}</small>
              </span>
            </label>
          ))}
        </div>
      </div>
      <label>
        {form.serviceLabel}
        <select name="service">{opts(form.services)}</select>
      </label>
      <label>
        {form.languageLabel}
        <select name="language" defaultValue={form.languages?.[locale === 'en' ? 1 : locale === 'ko' ? 2 : 0]}>
          {opts(form.languages)}
        </select>
      </label>
      <label>
        {form.dateLabel}
        <input type="date" name="date" min={minDate} required />
      </label>
      <label>
        {form.timeLabel}
        <select name="time">{opts(form.times)}</select>
      </label>
      <label>
        {form.nameLabel}
        <input name="name" required placeholder={form.namePlaceholder} autoComplete="name" />
      </label>
      <label>
        {form.phoneLabel}
        <input name="phone" required type="tel" placeholder={form.phonePlaceholder} autoComplete="tel" />
      </label>
      <label className="full">
        {form.emailLabel}
        <input name="email" required type="email" placeholder={form.emailPlaceholder} autoComplete="email" />
      </label>
      <label>
        {form.insuranceLabel}
        <select name="insurance">{opts(form.insurance)}</select>
      </label>
      <label>
        {form.newLabel}
        <select name="visit">{opts(form.newOptions)}</select>
      </label>
      <label className="full">
        {form.noteLabel}
        <textarea name="note" rows={3} placeholder={form.notePlaceholder} />
      </label>
      <label className="hp" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="full row">
        <button className="btn" type="submit" data-track="form_submit" disabled={state === 'sending'}>
          <Ic name="cal" />
          {state === 'sending' ? form.submitting : form.submit}
        </button>
        <small className="mute">{form.consent}</small>
      </div>
      {state === 'error' && (
        <p className="full err" role="alert">
          {message}
        </p>
      )}
    </form>
  );
}
