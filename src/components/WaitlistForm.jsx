import { useState } from 'react';
import { joinWaitlist } from '../lib/waitlist';
import { services } from '../lib/content';
import Arrow from './Arrow';
import CareIcon from './CareIcon';
import WaitlistPass from './WaitlistPass';

const initial = { name: '', phone: '', email: '', locality: '', services: [], website: '' };

// Short reference code, e.g. UW-7K2QX (no 0/O/1/I to avoid mix-ups).
function makeCode() {
  const abc = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return 'UW-' + Array.from(bytes, (b) => abc[b % abc.length]).join('');
}

export default function WaitlistForm() {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [code] = useState(makeCode);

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
        code,
      });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <WaitlistPass
        name={form.name.trim()}
        email={form.email.trim()}
        locality={form.locality.trim()}
        services={form.services}
        code={code}
      />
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
                className={`inline-flex items-center gap-2 border px-3 py-2 text-[14px] transition-all duration-200 active:scale-95 ${
                  on ? 'border-ink bg-ink text-paper' : 'border-rule bg-card hover:border-ink'
                }`}
              >
                <CareIcon name={s.icon} size={18} className={on ? 'text-skydeep' : 'text-muted'} />
                {s.name}
              </button>
            );
          })}
        </div>
      </fieldset>

      <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" className="btn disabled:opacity-60" disabled={status === 'sending'}>
          {status === 'sending' ? (
            <>
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper" aria-hidden="true" />
              Adding you…
            </>
          ) : (
            <>
              Join the waitlist <Arrow />
            </>
          )}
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
