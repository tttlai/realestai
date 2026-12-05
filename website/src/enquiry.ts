// Sending an enquiry: shared by the homepage form (EnquiryForm.tsx) and /enquire/ (enquire/).
// Each one is emailed to us through Web3Forms (web3forms.com). The access key only lets a form
// on realestai.in send to the inbox it was created for, so it is safe to publish.
const WEB3FORMS_KEY = '5ddd2a67-265b-46d4-951c-547761033903';

export const CONTACT_EMAIL = 'realassisthq@gmail.com';
export const CONSULTATION_LINK = 'https://cal.com/trishal-suvarna-zo4ibc/30min';
const MIN_SECONDS = 3; // faster than this is a bot

// `value` is what ?interest= links use, so keep them stable.
export const INTERESTS = [
  { value: 'whatsapp_broker', label: 'WhatsApp assistant for property brokers' },
  { value: 'realassist', label: 'RealAssist for landlords' },
  { value: 'customer_service', label: 'AI customer service' },
  { value: 'workflow', label: 'Workflow automation' },
  { value: 'scheduling', label: 'Appointment scheduling' },
  { value: 'custom_agent', label: 'Custom AI agent' },
  { value: 'not_sure', label: 'Not sure yet' },
];

export const NAME_ERROR = 'Please tell us your name.';
export const PHONE_ERROR =
  'Please check your WhatsApp number. For numbers outside India, start with + and the country code.';
export const SEND_ERROR = "Sorry, we couldn't send that. Please try again in a minute.";

export type Enquiry = {
  name: string;
  phone: string; // as typed
  email: string;
  business: string;
  interests: string[]; // values from INTERESTS
  message: string;
  honeypot: string; // a hidden field people leave empty
  loadedAt: number; // Date.now() when the form appeared
};

export type Result = { ok: true } | { ok: false; field?: 'name' | 'phone'; error: string };

/** Typed numbers become digits with the country code and no +, e.g. 919876543210. */
export function normalisePhone(raw: string): string | null {
  const hasPlus = raw.trim().startsWith('+');
  let digits = raw.replace(/\D/g, '');
  if (!hasPlus) digits = digits.replace(/^0+/, '');
  if (!hasPlus && /^[6-9]\d{9}$/.test(digits)) return '91' + digits;
  if (/^91[6-9]\d{9}$/.test(digits)) return digits;
  if (hasPlus && digits.length >= 8 && digits.length <= 15) return digits;
  return null;
}

/** Where the visitor came from: the link's utm_source, the in-app browser, or the referrer. */
export function enquirySource(): string {
  const utm = new URLSearchParams(location.search).get('utm_source');
  if (utm) return utm.slice(0, 100);
  if (/Instagram/i.test(navigator.userAgent)) return 'instagram';
  if (/FBAN|FBAV/i.test(navigator.userAgent)) return 'facebook';
  try {
    if (document.referrer) return new URL(document.referrer).hostname.slice(0, 100);
  } catch {
    // not a URL
  }
  return 'direct';
}

/** Interests named in the link, e.g. ?interest=whatsapp_broker */
export function linkedInterests(): string[] {
  const known = new Set(INTERESTS.map((i) => i.value));
  return new URLSearchParams(location.search).getAll('interest').filter((v) => known.has(v));
}

export async function sendEnquiry(enquiry: Enquiry): Promise<Result> {
  const name = enquiry.name.trim();
  if (!name) return { ok: false, field: 'name', error: NAME_ERROR };
  const phone = normalisePhone(enquiry.phone);
  if (!phone) return { ok: false, field: 'phone', error: PHONE_ERROR };

  // Bots: pretend it worked.
  if (enquiry.honeypot || (Date.now() - enquiry.loadedAt) / 1000 < MIN_SECONDS) return { ok: true };

  const labels = INTERESTS.filter((i) => enquiry.interests.includes(i.value)).map((i) => i.label);
  const email = enquiry.email.trim();
  const source = enquirySource();
  // Field names are the labels in the email.
  const payload = {
    access_key: WEB3FORMS_KEY,
    subject: `New enquiry from ${name} (${source})`,
    from_name: 'Realest AI website',
    ...(email && { replyto: email }),
    Name: name,
    WhatsApp: `+${phone} · https://wa.me/${phone}`,
    Email: email || '-',
    Business: enquiry.business.trim() || '-',
    'Interested in': labels.join(', ') || '-',
    Message: enquiry.message.trim() || '-',
    'Came from': source,
    Page: location.pathname + location.search + location.hash,
  };
  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) return { ok: false, error: SEND_ERROR };
  } catch {
    return { ok: false, error: SEND_ERROR };
  }
  return { ok: true };
}
