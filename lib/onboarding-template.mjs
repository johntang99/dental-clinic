// Shared by the admin onboarding API (app/api/admin/onboarding/route.ts) and
// the CLI (scripts/onboard-client.mjs).
//
// Onboarding clones a template site and swaps the template's own business
// details for the new client's. Those details used to be written in the code;
// they now live in content/_templates/<siteId>.json so any site can serve as a
// template and no client information sits in source files.

import fs from 'fs';
import path from 'path';

/**
 * @typedef {Object} OnboardingTemplate
 * @property {string} siteId
 * @property {boolean} [default]
 * @property {string} businessName
 * @property {string} [shortName]
 * @property {string} [domain]
 * @property {string} [phone]
 * @property {string} [phoneE164]
 * @property {string} [email]
 * @property {string} [appointmentsEmail]
 * @property {{street?: string, city?: string, state?: string, zip?: string}} [address]
 * @property {string[]} [doctorSlugs]
 */

/**
 * Load a template manifest. With no id, uses the manifest marked
 * "default": true (or the only one present).
 * @param {string} contentDir absolute path to content/
 * @param {string} [templateId]
 * @returns {OnboardingTemplate}
 */
export function loadOnboardingTemplate(contentDir, templateId) {
  const dir = path.join(contentDir, '_templates');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
  const all = files.map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')));
  const found = templateId
    ? all.find((t) => t.siteId === templateId)
    : all.find((t) => t.default) || (all.length === 1 ? all[0] : undefined);
  if (!found) {
    throw new Error(
      templateId
        ? `No onboarding template manifest for "${templateId}" in content/_templates/`
        : 'No default onboarding template in content/_templates/ (set "default": true on one)'
    );
  }
  return found;
}

function phoneToTel(phone) {
  return 'tel:+1' + String(phone).replace(/[^0-9]/g, '');
}

/**
 * Ordered [templateValue, clientValue] pairs (longest/most specific first).
 * Pairs are only included when both the template value and the client value
 * are known, so nothing is replaced with an empty string.
 * @param {OnboardingTemplate} t
 * @param {{business: {name: string}, location?: any, domains?: {production?: string}}} intake
 * @param {string} [fallbackDomain]
 * @returns {[string, string][]}
 */
export function buildTemplateReplacements(t, intake, fallbackDomain) {
  const biz = intake.business;
  const loc = intake.location || {};
  /** @type {[string, string][]} */
  const out = [];
  const add = (from, to) => {
    if (from && to) out.push([from, to]);
  };

  add(t.businessName, biz.name);
  add(t.shortName, biz.name.replace(/ Clinic$/, '').replace(/ Practice$/, ''));
  add(t.domain, intake.domains?.production || fallbackDomain);

  if (loc.phone) {
    add(t.phone, loc.phone);
    if (t.phoneE164) {
      add(`tel:${t.phoneE164}`, phoneToTel(loc.phone));
      add(t.phoneE164, loc.phone.replace(/[^0-9]/g, ''));
    }
  }
  if (loc.email) {
    add(t.email && `mailto:${t.email}`, `mailto:${loc.email}`);
    add(t.email, loc.email);
  }
  add(t.appointmentsEmail, loc.emailAppointments || loc.email);

  const a = t.address || {};
  if (loc.address && loc.city && loc.state && loc.zip && a.street && a.city && a.state && a.zip) {
    add(`${a.street}, ${a.city}, ${a.state} ${a.zip}`, `${loc.address}, ${loc.city}, ${loc.state} ${loc.zip}`);
    add(a.street, loc.address);
    add(`${a.city}, ${a.state} ${a.zip}`, `${loc.city}, ${loc.state} ${loc.zip}`);
    add(`${a.city}, ${a.state}`, `${loc.city}, ${loc.state}`);
    add(a.city, loc.city);
    add(`${a.state} ${a.zip}`, `${loc.state} ${loc.zip}`);
    add(a.zip, loc.zip);
  }
  return out;
}

/**
 * Strings that must not survive in a finished client site.
 * @param {OnboardingTemplate} t
 * @returns {string[]}
 */
export function templateContaminationTerms(t) {
  return [t.shortName || t.businessName, t.domain, t.phone, t.address?.street].filter(Boolean);
}
