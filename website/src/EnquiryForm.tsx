import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CONSULTATION_LINK,
  CONTACT_EMAIL,
  INTERESTS,
  linkedInterests,
  sendEnquiry,
} from './enquiry';

// The homepage copy of the form at /enquire/. Both send with enquiry.ts.
const input =
  'w-full rounded-lg border-[1.5px] border-day-line bg-white px-3.5 py-3 text-ink ' +
  'focus:border-teal focus:outline-none focus:ring-[3px] focus:ring-teal/20 ' +
  'aria-[invalid=true]:border-[#a8261b]';
const optional = <span className="ml-1 text-base font-normal text-ink-soft">optional</span>;

export default function EnquiryForm() {
  const [loadedAt] = useState(() => Date.now());
  const [preselected] = useState(linkedInterests);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [invalid, setInvalid] = useState<'name' | 'phone' | null>(null);
  const [error, setError] = useState<{ message: string; withEmail: boolean } | null>(null);
  const thanksRef = useRef<HTMLDivElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? '');
    setError(null);
    setInvalid(null);
    setSending(true);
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
    setSending(false);
    if (result.ok) {
      setSent(true);
      requestAnimationFrame(() => thanksRef.current?.focus());
    } else {
      setError({ message: result.error, withEmail: !result.field });
      if (result.field) {
        setInvalid(result.field);
        (form.elements.namedItem(result.field) as HTMLInputElement).focus();
      }
    }
  }

  if (sent) {
    return (
      <div ref={thanksRef} tabIndex={-1} className="rounded-2xl bg-white p-6 shadow-xl shadow-night/10 md:p-10">
        <h3 className="text-[clamp(1.9rem,1.4rem+2vw,2.6rem)]">Thanks, we've got it.</h3>
        <p className="mb-6 mt-3">We'll message you within one working day. Want to talk sooner?</p>
        <a
          href={CONSULTATION_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="button w-full justify-center bg-night text-snow"
        >
          Book a 30-minute call
          <ArrowRight aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-2xl bg-white p-6 shadow-xl shadow-night/10 md:p-10"
      aria-label="Enquiry"
    >
      <div className="grid gap-x-5 sm:grid-cols-2">
        <div className="mb-5">
          <label htmlFor="enq-name" className="mb-1.5 block font-bold">
            Your name
          </label>
          <input
            id="enq-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            required
            aria-invalid={invalid === 'name'}
            className={input}
          />
        </div>
        <div className="mb-5">
          <label htmlFor="enq-phone" className="mb-1.5 block font-bold">
            WhatsApp number
          </label>
          <input
            id="enq-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            placeholder="98765 43210"
            required
            aria-invalid={invalid === 'phone'}
            aria-describedby="enq-phone-hint"
            className={input}
          />
          <p id="enq-phone-hint" className="mt-1.5 text-base text-ink-soft">
            No +91 needed for Indian numbers.
          </p>
        </div>
        <div className="mb-5">
          <label htmlFor="enq-email" className="mb-1.5 block font-bold">
            Email {optional}
          </label>
          <input id="enq-email" name="email" type="email" autoComplete="email" maxLength={200} className={input} />
        </div>
        <div className="mb-5">
          <label htmlFor="enq-business" className="mb-1.5 block font-bold">
            Your business {optional}
          </label>
          <input
            id="enq-business"
            name="business"
            type="text"
            autoComplete="organization"
            maxLength={200}
            placeholder="e.g. dental clinic in Pune"
            className={input}
          />
        </div>
      </div>

      <fieldset className="mb-5 min-w-0">
        <legend className="mb-1.5 font-bold">
          What can we help with? <span className="ml-1 text-base font-normal text-ink-soft">pick any</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map(({ value, label }) => (
            <label key={value} className="cursor-pointer">
              <input
                type="checkbox"
                name="interests"
                value={value}
                defaultChecked={preselected.includes(value)}
                className="peer sr-only"
              />
              <span className="inline-block rounded-full border-[1.5px] border-day-line px-3.5 py-2 leading-tight peer-checked:border-teal peer-checked:bg-mint-soft peer-checked:font-bold peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#f3bd62]">
                {label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mb-5">
        <label htmlFor="enq-message" className="mb-1.5 block font-bold">
          Anything else? {optional}
        </label>
        <textarea
          id="enq-message"
          name="message"
          rows={3}
          maxLength={2000}
          placeholder="What takes up your team's time today?"
          className={`${input} resize-y`}
        />
      </div>

      {/* Left empty by people; bots that fill every field are dropped. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="enq-website">Website</label>
        <input id="enq-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-[#fbe9e7] px-3.5 py-3 text-[#a8261b]">
          {error.message}
          {error.withEmail && (
            <>
              {' '}You can also email us at <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>.
            </>
          )}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="button w-full justify-center bg-night text-snow disabled:cursor-wait disabled:opacity-60"
      >
        {sending ? 'Sending…' : 'Send'}
        {!sending && <ArrowRight aria-hidden="true" />}
      </button>
      <p className="mt-3.5 text-center text-base text-ink-soft">
        We'll only use your details to reply to this enquiry. See our{' '}
        <a href="/privacy/" className="underline underline-offset-4">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
