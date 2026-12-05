// The standalone form at /enquire/ (enquire/index.html), without React so it loads fast in
// Instagram's in-app browser. The homepage uses EnquiryForm.tsx; both send with enquiry.ts.
import { CONTACT_EMAIL, INTERESTS, linkedInterests, sendEnquiry } from './enquiry';
import '../enquire/enquire.css';

const form = document.getElementById('enquiry') as HTMLFormElement;
const errorBox = document.getElementById('error') as HTMLParagraphElement;
const thanks = document.getElementById('thanks') as HTMLElement;
const chips = document.getElementById('chips') as HTMLDivElement;
const button = form.querySelector('button[type="submit"]') as HTMLButtonElement;
const loadedAt = Date.now();

const preselected = linkedInterests();
for (const { value, label } of INTERESTS) {
  const box = Object.assign(document.createElement('input'), {
    type: 'checkbox',
    name: 'interests',
    value,
    checked: preselected.includes(value),
  });
  const text = Object.assign(document.createElement('span'), { textContent: label });
  const chip = document.createElement('label');
  chip.append(box, text);
  chips.append(chip);
}

function showError(message: string, withEmail: boolean) {
  errorBox.textContent = message;
  if (withEmail) {
    const link = Object.assign(document.createElement('a'), {
      href: `mailto:${CONTACT_EMAIL}`,
      textContent: CONTACT_EMAIL,
    });
    errorBox.append(' You can also email us at ', link, '.');
  }
  errorBox.hidden = false;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  for (const input of form.querySelectorAll('[aria-invalid]')) input.removeAttribute('aria-invalid');

  const data = new FormData(form);
  const text = (key: string) => String(data.get(key) ?? '');
  button.disabled = true;
  button.textContent = 'Sending…';
  const result = await sendEnquiry({
    name: text('name'),
    phone: text('phone'),
    email: text('email'),
    business: text('business'),
    interests: data.getAll('interests').map(String),
    message: text('message'),
    honeypot: text('website'),
    loadedAt,
  });
  button.disabled = false;
  button.textContent = 'Send';

  if (result.ok) {
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
    thanks.scrollIntoView({ block: 'center' });
  } else if (result.field) {
    const input = document.getElementById(result.field) as HTMLInputElement;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    showError(result.error, false);
  } else {
    showError(result.error, true);
  }
});
