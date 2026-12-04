import { useState } from 'react';
import { joinWaitlist } from '../lib/waitlist';
import { services } from '../lib/content';
import Arrow from './Arrow';

const initial = { name: '', phone: '', email: '', locality: '', services: [], website: '' };

export default function WaitlistForm() {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done | error

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const toggle = (name) =>
    setForm((f) => ({
      ...f,
      services: f.services.includes(name) ? f.services.filter((s) => s !== name) : [...f.services, name],
    }));

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Please tell us your name.';
    if (!form.email.trim()) e.email = 'We need an email to tell you when we launch.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'That email doesn’t look right.';
    const digits = form.phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (form.phone.trim() && !/^[6-9]\d{9}$/.test(digits)) e.phone = 'Enter a 10-digit mobile number, or leave it blank.';
    if (!form.locality.trim()) e.locality = 'Which area are you in?';
    return { e, digits };
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (form.website) return; // bots fill the hidden field
    const { e, digits } = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setStatus('sending');
    try {
      await joinWaitlist({
        name: form.name.trim(),
        phone: form.phone.trim() ? digits : '',
        email: form.email.trim(),
        locality: form.locality.trim(),
        services: form.services,
      });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <div className="border border-rule bg-card p-8" role="status">
        <p className="eyebrow">You’re on the list</p>
        <h3 className="mt-3 text-3xl">Thank you, {form.name.trim().split(' ')[0]}.</h3>
        <p className="mt-3 max-w-md text-muted">
          We’ll email {form.email.trim()} when UrbanWash starts in {form.locality.trim()}. No spam, just the one message
          that matters.
        </p>
      </div>
    );
  }

  const label = 'mb-2 block text-[14px] font-medium';
  const err = (k) => errors[k] && <p className="mt-1.5 text-[13px] text-red-700">{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="wl-name" className={label}>Full name</label>
          <input id="wl-name" className="field" autoComplete="name" value={form.name} onChange={set('name')} />
          {err('name')}
        </div>
        <div>
          <label htmlFor="wl-email" className={label}>Email</label>
          <input id="wl-email" className="field" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
          {err('email')}
        </div>
        <div>
          <label htmlFor="wl-locality" className={label}>Your area</label>
          <input id="wl-locality" className="field" autoComplete="address-level3" placeholder="e.g. Andheri West" value={form.locality} onChange={set('locality')} />
          {err('locality')}
        </div>
        <div>
          <label htmlFor="wl-phone" className={label}>
            Mobile <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="wl-phone" className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" value={form.phone} onChange={set('phone')} />
          {err('phone')}
        </div>
      </div>

      <fieldset>
        <legend className={label}>
          What would you use us for? <span className="font-normal text-muted">(optional)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {services.map((s) => {
            const on = form.services.includes(s.name);
            return (
              <button
                key={s.slug}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.name)}
                className={`border px-3.5 py-2 text-[14px] transition-colors ${
                  on ? 'border-ink bg-ink text-paper' : 'border-rule bg-card hover:border-ink'
                }`}
              >
                {s.name}
              </button>
            );
          })}
        </div>
      </fieldset>

      <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" className="btn disabled:opacity-60" disabled={status === 'sending'}>
          {status === 'sending' ? 'Adding you…' : 'Join the waitlist'}
          {status !== 'sending' && <Arrow />}
        </button>
        <p className="text-[13px] text-muted">We only use your details to tell you when we launch near you.</p>
      </div>
      {status === 'error' && (
        <p className="text-[14px] text-red-700" role="alert">
          Something went wrong on our side. Please try again in a minute.
        </p>
      )}
    </form>
  );
}
