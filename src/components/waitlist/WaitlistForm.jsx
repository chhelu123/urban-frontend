import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, Loader2, MapPin, X } from 'lucide-react';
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
      value={{ interests, addInterest, removeInterest, joined, setJoined, place, open, openWaitlist, close: () => setOpen(false), source }}
    >
      {children}
      <WaitlistModal />
    </WaitlistContext.Provider>
  );
}

export const useWaitlist = () => useContext(WaitlistContext);

/** The "Join the waitlist" button. Opens the popup, or says you're in once joined. */
export function JoinButton({ source = 'button', tone = 'blue', className = '', children = 'Join the waitlist' }) {
  const { openWaitlist, joined } = useWaitlist();
  if (joined && tone !== 'header') {
    return (
      <span className={`inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white/10 px-5 text-[15px] font-medium text-white ring-1 ring-white/20 backdrop-blur ${className}`}>
        <Check size={17} className="text-[#7d9bff]" aria-hidden /> You're on the waitlist
      </span>
    );
  }
  return (
    <button type="button" onClick={() => openWaitlist(source)} className={`${tone === 'white' || tone === 'header' ? 'wl-btn-white' : 'wl-btn-blue'} ${className}`}>
      {children}
      <ArrowRight size={17} aria-hidden />
    </button>
  );
}

const PHONE_RE = /^[6-9]\d{9}$/; // Indian mobile numbers

function WaitlistModal() {
  const { open, close, source, interests, removeInterest, joined, setJoined, place } = useWaitlist();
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

  if (!open) return null;

  const digits = phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!PHONE_RE.test(digits)) next.phone = 'Enter a 10-digit mobile number.';
    setErrors(next);
    if (Object.keys(next).length) {
      (next.email ? first.current : box.current?.querySelector('input[type=tel]'))?.focus();
      return;
    }
    setStatus('sending');
    setFailure('');
    try {
      const entry = await joinWaitlist({ email, phone: `+91${digits}`, interests, source, area: placeLabel(place) || undefined });
      setJoined({ email: entry.email, createdAt: entry.createdAt });
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setFailure(err.message || 'Something went wrong. Please try again.');
    }
  };

  const field = 'min-h-[52px] w-full rounded-2xl bg-[#f5f5f7] px-4 text-base text-[#0a0a0b] outline-none ring-1 ring-black/5 transition-shadow placeholder:text-[#6e6e73] focus:ring-2 focus:ring-[#0a45ff] focus-visible:ring-offset-0';

  return createPortal(
    <div className="wl fixed inset-0 z-[100] flex items-end justify-center bg-transparent sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby={`${id}-t`}>
      <button type="button" className="absolute inset-0 cursor-default bg-[#040a26]/70 backdrop-blur-sm" aria-label="Close" tabIndex={-1} onClick={close} />
      <div ref={box} className="wl-rise relative w-full max-w-md overflow-hidden rounded-t-[28px] bg-white shadow-[0_40px_120px_-20px_rgba(4,10,38,0.6)] sm:rounded-[28px]" style={{ animationDuration: '.5s' }}>
        <div className="relative overflow-hidden px-6 pb-6 pt-7 text-white sm:px-8">
          <div className="absolute inset-0 bg-[#040a26]" aria-hidden />
          <div className="absolute inset-x-[-30%] bottom-[-60%] h-[160%] bg-[radial-gradient(50%_50%_at_50%_100%,#7d9bff_0%,#2f63ff_30%,#0a45ff_48%,#0a2a9e_70%,transparent_95%)] opacity-80" aria-hidden />
          <button type="button" onClick={close} className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close">
            <X size={18} aria-hidden />
          </button>
          <div className="relative">
            {where && (
              <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm text-white/80 ring-1 ring-white/15">
                <MapPin size={14} aria-hidden /> {where}
              </p>
            )}
            <h2 id={`${id}-t`} className="text-[1.9rem] leading-[1.05]">
              {status === 'done' ? (
                <>You're on the list.</>
              ) : (
                <>
                  <span className="block">Join the Waitlist.</span>
                  <span className="block text-white/55">{where ? `Coming Soon to ${where}.` : 'Be First in Line.'}</span>
                </>
              )}
            </h2>
          </div>
        </div>

        {status === 'done' ? (
          <div className="px-6 pb-7 pt-5 sm:px-8">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0a45ff] text-white">
                <Check size={18} strokeWidth={3} aria-hidden />
              </span>
              <p role="status" className="leading-relaxed text-[#6e6e73]">
                {joined?.email ? (
                  <>
                    We'll email <span className="text-[#0a0a0b]">{joined.email}</span>
                  </>
                ) : (
                  <>We'll let you know</>
                )}{' '}
                and send an SMS the moment pickups open {where ? `in ${where}` : 'near you'}.
              </p>
            </div>
            <button type="button" onClick={close} className="wl-btn-blue mt-6 w-full" ref={first}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="px-6 pb-7 pt-5 sm:px-8">
            <label htmlFor={`${id}-e`} className="mb-1.5 block text-sm font-medium">Email</label>
            <input
              ref={first}
              id={`${id}-e`}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
              }}
              aria-invalid={!!errors.email || undefined}
              aria-describedby={errors.email ? `${id}-ee` : undefined}
              className={`${field} ${errors.email ? '!ring-2 !ring-red-400' : ''}`}
            />
            {errors.email && <p id={`${id}-ee`} className="mt-1.5 text-sm text-red-600">{errors.email}</p>}

            <label htmlFor={`${id}-p`} className="mb-1.5 mt-4 block text-sm font-medium">Mobile number</label>
            <div className={`flex items-center rounded-2xl bg-[#f5f5f7] ring-1 ring-black/5 focus-within:ring-2 focus-within:ring-[#0a45ff] ${errors.phone ? '!ring-2 !ring-red-400' : ''}`}>
              <span className="select-none border-r border-black/10 pl-4 pr-3 text-base text-[#6e6e73]">+91</span>
              <input
                id={`${id}-p`}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="98765 43210"
                maxLength={14}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/[^\d\s+-]/g, ''));
                  if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }));
                }}
                aria-invalid={!!errors.phone || undefined}
                aria-describedby={errors.phone ? `${id}-pe` : undefined}
                className="min-h-[52px] w-full bg-transparent px-3 text-base text-[#0a0a0b] outline-none placeholder:text-[#6e6e73] focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
            {errors.phone && <p id={`${id}-pe`} className="mt-1.5 text-sm text-red-600">{errors.phone}</p>}

            {interests.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm text-[#6e6e73]">Interested in</span>
                {interests.map((it) => (
                  <span key={it} className="inline-flex items-center gap-1 rounded-full bg-[#eef2ff] py-1 pl-3 pr-1 text-sm text-[#0a2a9e]">
                    {it}
                    <button type="button" onClick={() => removeInterest(it)} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-black/10" aria-label={`Remove ${it}`}>
                      <X size={13} aria-hidden />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {failure && <p className="mt-4 text-sm text-red-600" role="alert">{failure}</p>}

            <button type="submit" disabled={status === 'sending'} className="wl-btn-blue mt-6 w-full">
              {status === 'sending' ? <Loader2 size={18} className="animate-spin" aria-hidden /> : null}
              {status === 'sending' ? 'Joining…' : 'Join the waitlist'}
              {status !== 'sending' && <ArrowRight size={17} aria-hidden />}
            </button>
            <p className="mt-3 text-center text-sm text-[#6e6e73]">One email and one SMS when we launch near you. No spam.</p>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
