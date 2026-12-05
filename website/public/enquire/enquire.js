// Saves an enquiry to the `enquiries` table in Supabase (website/supabase/enquiries.sql).
// The publishable (anon) key is meant to be public: the table's policy lets it add rows only,
// never read them. NEVER put the secret / service_role key here.
const SUPABASE_URL = ''; // e.g. https://abcdefgh.supabase.co
const SUPABASE_KEY = ''; // Settings → API Keys → publishable key (or the legacy anon key)

const CONTACT_EMAIL = 'realassisthq@gmail.com';
const MIN_SECONDS = 3; // faster than this is a bot

const form = document.getElementById('enquiry');
const errorBox = document.getElementById('error');
const thanks = document.getElementById('thanks');
const phoneInput = document.getElementById('phone');
const nameInput = document.getElementById('name');
const loadedAt = Date.now();
const params = new URLSearchParams(location.search);

// A link can preselect interests, e.g. /enquire/?interest=whatsapp_broker
for (const value of params.getAll('interest')) {
  const box = form.querySelector(`input[name="interests"][value="${CSS.escape(value)}"]`);
  if (box) box.checked = true;
}

// Typed numbers become digits with the country code and no +, e.g. 919876543210.
function normalisePhone(raw) {
  const hasPlus = raw.trim().startsWith('+');
  let digits = raw.replace(/\D/g, '');
  if (!hasPlus && digits.startsWith('0')) digits = digits.replace(/^0+/, '');
  if (!hasPlus && /^[6-9]\d{9}$/.test(digits)) return '91' + digits;
  if (/^91[6-9]\d{9}$/.test(digits)) return digits;
  if (hasPlus && digits.length >= 8 && digits.length <= 15) return digits;
  return null;
}

function source() {
  const utm = params.get('utm_source');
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

function showError(message, withEmail) {
  errorBox.textContent = message;
  if (withEmail) {
    const link = document.createElement('a');
    link.href = `mailto:${CONTACT_EMAIL}`;
    link.textContent = CONTACT_EMAIL;
    errorBox.append(' You can also email us at ', link, '.');
  }
  errorBox.hidden = false;
}

function showThanks() {
  form.hidden = true;
  thanks.hidden = false;
  thanks.focus();
  thanks.scrollIntoView({ block: 'center' });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  nameInput.removeAttribute('aria-invalid');
  phoneInput.removeAttribute('aria-invalid');

  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const phone = normalisePhone(String(data.get('phone') || ''));
  if (!name) {
    nameInput.setAttribute('aria-invalid', 'true');
    nameInput.focus();
    showError('Please tell us your name.');
    return;
  }
  if (!phone) {
    phoneInput.setAttribute('aria-invalid', 'true');
    phoneInput.focus();
    showError('Please check your WhatsApp number. For numbers outside India, start with + and the country code.');
    return;
  }

  // Bots: pretend it worked.
  if (data.get('website') || (Date.now() - loadedAt) / 1000 < MIN_SECONDS) {
    showThanks();
    return;
  }

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    showError("Sorry, this form isn't switched on yet.", true);
    return;
  }

  const optional = (key) => String(data.get(key) || '').trim() || null;
  const row = {
    name,
    phone,
    email: optional('email'),
    business: optional('business'),
    interests: data.getAll('interests').map(String),
    message: optional('message'),
    source: source(),
    page: (location.pathname + location.search).slice(0, 300),
  };

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Sending…';
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/enquiries`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    showThanks();
  } catch {
    showError("Sorry, we couldn't send that. Please try again in a minute.", true);
  } finally {
    button.disabled = false;
    button.textContent = 'Send';
  }
});
