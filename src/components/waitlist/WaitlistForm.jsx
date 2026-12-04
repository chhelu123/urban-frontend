import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, Loader2, LocateFixed, X } from 'lucide-react';
import { EMAIL_RE, joinWaitlist, savedSignup } from '../../lib/waitlist';
import { cachedPlace, locateByDevice, locateByNetwork, permissionState } from '../../lib/location';

/* Shared waitlist state: the popup, picked garments and the visitor's area. */
const WaitlistContext = createContext(null);

export const placeLabel = (place) => (place ? [place.area, place.city].filter(Boolean).join(', ') : '');

export function WaitlistProvider({ children }) {
  const [interests, setInterests] = useState([]);
  const [joined, setJoined] = useState(() => savedSignup());
  const [place, setPlace] = useState(() => cachedPlace());
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState('hero');
  const addInterest = useCallback((item) => setInterests((l) => (l.includes(item) ? l : [...l, item])), []);
  const removeInterest = useCallback((item) => setInterests((l) => l.filter((x) => x !== item)), []);
  const openWaitlist = useCallback((from = 'button') => {
    setSource(from);
    setOpen(true);
  }, []);

  // Location, automatically: the town from the connection straight away (no prompt),
  // then the exact area from the device if the visitor allows it.
  useEffect(() => {
    if (place?.precise) return;
    let alive = true;
    locateByNetwork()
      .then((p) => alive && setPlace((cur) => (cur?.precise ? cur : p)))
      .catch(() => {});
    permissionState().then((s) => {
      if (s === 'denied') return;
      locateByDevice()
        .then((p) => alive && setPlace(p))
        .catch(() => {});
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <WaitlistContext.Provider
      value={{ interests, addInterest, removeInterest, joined, setJoined, place, setPlace, open, openWaitlist, close: () => setOpen(false), source }}
    >
      {children}
      <WaitlistModal />
    </WaitlistContext.Provider>
  );
}

export const useWaitlist = () => useContext(WaitlistContext);

/** The "Join the waitlist" button. Opens the popup, or says you're in once joined. */
export function JoinButton({ source = 'button', tone = 'blue', surface = 'dark', className = '', children = 'Join the waitlist' }) {
  const { openWaitlist, joined } = useWaitlist();
  const light = surface === 'light';
  if (joined && tone !== 'header') {
    return (
      <span
        className={`inline-flex min-h-[48px] items-center gap-2 rounded-lg px-5 text-[15px] font-medium ${
          light ? 'bg-white text-[#0a0a0b] ring-1 ring-[#175cd4]/15' : 'bg-white/10 text-white ring-1 ring-white/20 backdrop-blur'
        } ${className}`}
      >
        <Check size={17} className={light ? 'text-[#175cd4]' : 'text-[#6fa8ff]'} aria-hidden /> You're on the waitlist
      </span>
    );
  }
  const look = tone === 'white' || (tone === 'header' && !light) ? 'wl-btn-white' : tone === 'header' ? 'wl-btn-blue' : 'wl-btn-blue';
  return (
    <button type="button" onClick={() => openWaitlist(source)} className={`${look} ${className}`}>
      {children}
      <ArrowRight size={17} aria-hidden />
    </button>
  );
}

const PHONE_RE = /^[6-9]\d{9}$/; // Indian mobile numbers

function WaitlistModal() {
  const { open, close, source, interests, removeInterest, joined, setJoined, place, setPlace } = useWaitlist();
  const [area, setArea] = useState('');
  const areaTouched = useRef(false);
  const [locating, setLocating] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [failure, setFailure] = useState('');
  const box = useRef(null);
  const first = useRef(null);
  const id = useId();
  const where = place?.area || place?.city;

  useEffect(() => {
    if (!open) return;
    setStatus(joined ? 'done' : 'idle');
    setFailure('');
    const prev = document.activeElement;
    const y = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const t = setTimeout(() => first.current?.focus(), 60);
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab' || !box.current) return;
      const f = box.current.querySelectorAll('button, input, a[href]');
      if (!f.length) return;
      const a = f[0];
      const b = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        b.focus();
      } else if (!e.shiftKey && document.activeElement === b) {
        e.preventDefault();
        a.focus();
      }
    };
    addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = y;
      prev?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && !areaTouched.current) setArea(placeLabel(place));
  }, [open, place]);

  const locateMe = async () => {
    setLocating(true);
    try {
      const p = await locateByDevice();
      setPlace(p);
      areaTouched.current = false;
      setArea(placeLabel(p));
      setErrors((x) => ({ ...x, area: undefined }));
    } catch {
      setErrors((x) => ({ ...x, area: 'Couldn’t get your location. Please type your area.' }));
    } finally {
      setLocating(false);
    }
  };

  if (!open) return null;

  const digits = phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (digits && !PHONE_RE.test(digits)) next.phone = 'Enter a 10-digit mobile number, or leave it empty.';
    if (area.trim().length < 2) next.area = 'Enter your area or locality.';
    setErrors(next);
    if (Object.keys(next).length) {
      (next.email ? first.current : next.phone ? box.current?.querySelector('input[type=tel]') : box.current?.querySelector(`#${CSS.escape(id + '-a')}`))?.focus();
      return;
    }
    setStatus('sending');
    setFailure('');
    try {
      const entry = await joinWaitlist({ email, phone: digits ? `+91${digits}` : undefined, interests, source, area: area.trim() });
      setJoined({ email: entry.email, createdAt: entry.createdAt });
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setFailure(err.message || 'Something went wrong. Please try again.');
    }
  };

  const field =
    'h-12 w-full rounded-lg border border-white/15 bg-black px-4 text-base text-white outline-none transition-colors placeholder:text-white/40 hover:border-white/25 focus:border-white/50 focus-visible:ring-0 focus-visible:ring-offset-0';
  const bad = '!border-red-400/80';
  const errText = 'mt-1.5 text-left text-sm text-red-400';

  return createPortal(
    <div className="wl fixed inset-0 z-[100] flex items-center justify-center !bg-transparent p-4" role="dialog" aria-modal="true" aria-labelledby={`${id}-t`}>
      <button type="button" className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm" aria-label="Close" tabIndex={-1} onClick={close} />
      <div
        ref={box}
        className="wl-rise relative max-h-[calc(100svh-2rem)] w-full max-w-[400px] overflow-y-auto rounded-xl border border-white/10 bg-[#141414] px-6 pb-7 pt-8 text-center text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] sm:px-8"
        style={{ animationDuration: '.45s' }}
      >
        <button type="button" onClick={close} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-md text-white/50 hover:bg-white/10 hover:text-white" aria-label="Close">
          <X size={18} aria-hidden />
        </button>

        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/15">
          {status === 'done' ? <Check size={24} strokeWidth={2.5} aria-hidden /> : <img src="/logo.png" alt="" className="h-8 w-8 rounded-md object-contain" />}
        </span>
        <h2 id={`${id}-t`} className="mt-5 text-[1.75rem] font-semibold leading-tight tracking-[-0.02em]">
          {status === 'done' ? "You're on the list" : 'Join the Waitlist'}
        </h2>
        <p className="mt-2 text-[15px] text-white/50">
          {status === 'done'
            ? `We'll let you know the moment pickups open ${where ? `in ${where}` : 'near you'}.`
            : where
              ? `UrbanWash is starting in ${where} soon.`
              : 'Be first when we launch near you.'}
        </p>

        {status === 'done' ? (
          <>
            {joined?.email && (
              <p role="status" className="mt-6 rounded-lg border border-white/10 bg-black px-4 py-3 text-[15px] text-white/80">
                {joined.email}
              </p>
            )}
            <button type="button" onClick={close} className="mt-4 h-12 w-full rounded-lg bg-[#ededed] text-base font-medium text-black transition-colors hover:bg-white" ref={first}>
              Done
            </button>
          </>
        ) : (
          <form onSubmit={submit} noValidate className="mt-7 space-y-3">
            <div>
              <label htmlFor={`${id}-e`} className="sr-only">Email address (required)</label>
              <input
                ref={first}
                id={`${id}-e`}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="name@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
                }}
                aria-invalid={!!errors.email || undefined}
                aria-describedby={errors.email ? `${id}-ee` : undefined}
                className={`${field} ${errors.email ? bad : ''}`}
              />
              {errors.email && <p id={`${id}-ee`} className={errText}>{errors.email}</p>}
            </div>

            <div>
              <label htmlFor={`${id}-p`} className="sr-only">Mobile number (optional)</label>
              <div className={`flex h-12 items-center rounded-lg border border-white/15 bg-black transition-colors hover:border-white/25 focus-within:border-white/50 ${errors.phone ? bad : ''}`}>
                <span className="select-none border-r border-white/15 pl-4 pr-3 text-base text-white/40">+91</span>
                <input
                  id={`${id}-p`}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="Mobile number (optional)"
                  maxLength={14}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/[^\d\s+-]/g, ''));
                    if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }));
                  }}
                  aria-invalid={!!errors.phone || undefined}
                  aria-describedby={errors.phone ? `${id}-pe` : undefined}
                  className="h-full w-full min-w-0 bg-transparent px-3 text-base text-white outline-none placeholder:text-white/40 focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              {errors.phone && <p id={`${id}-pe`} className={errText}>{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor={`${id}-a`} className="sr-only">Your area (required)</label>
              <div className={`flex h-12 items-center rounded-lg border border-white/15 bg-black transition-colors hover:border-white/25 focus-within:border-white/50 ${errors.area ? bad : ''}`}>
                <input
                  id={`${id}-a`}
                  type="text"
                  autoComplete="address-level2"
                  placeholder="Your area, e.g. Virar West"
                  value={area}
                  onChange={(e) => {
                    areaTouched.current = true;
                    setArea(e.target.value);
                    if (errors.area) setErrors((x) => ({ ...x, area: undefined }));
                  }}
                  aria-invalid={!!errors.area || undefined}
                  aria-describedby={errors.area ? `${id}-ae` : undefined}
                  className="h-full w-full min-w-0 bg-transparent px-4 text-base text-white outline-none placeholder:text-white/40 focus-visible:ring-0 focus-visible:ring-offset-0"
                />
                <button
                  type="button"
                  onClick={locateMe}
                  disabled={locating}
                  className="mr-1.5 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-white/15 px-2.5 text-sm text-white/80 transition-colors hover:border-white/30 hover:text-white disabled:opacity-60"
                  aria-label="Use my current location"
                >
                  {locating ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <LocateFixed size={15} aria-hidden />}
                  <span className="hidden min-[380px]:inline">{locating ? 'Finding…' : 'Locate'}</span>
                </button>
              </div>
              {errors.area && <p id={`${id}-ae`} className={errText}>{errors.area}</p>}
            </div>

            {interests.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-left">
                <span className="text-sm text-white/40">Interested in</span>
                {interests.map((it) => (
                  <span key={it} className="inline-flex items-center gap-1 rounded-md border border-white/15 py-0.5 pl-2.5 pr-0.5 text-sm text-white/80">
                    {it}
                    <button type="button" onClick={() => removeInterest(it)} className="flex h-6 w-6 items-center justify-center rounded hover:bg-white/10" aria-label={`Remove ${it}`}>
                      <X size={13} aria-hidden />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {failure && <p className="text-sm text-red-400" role="alert">{failure}</p>}

            <button
              type="submit"
              disabled={status === 'sending'}
              className="!mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#ededed] text-base font-medium text-black transition-colors hover:bg-white disabled:opacity-70"
            >
              {status === 'sending' && <Loader2 size={18} className="animate-spin" aria-hidden />}
              {status === 'sending' ? 'Joining…' : 'Join the waitlist'}
            </button>

            <div className="!my-6 h-px bg-white/10" aria-hidden />
            <p className="text-sm leading-relaxed text-white/40">
              One message when we launch near you. No spam.
              <br />
              Mobile number is optional.
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
