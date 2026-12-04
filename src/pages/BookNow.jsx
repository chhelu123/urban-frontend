import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Crosshair, Droplets, Home as HomeIcon, MapPin, MessageCircle,
  Minus, Package, Pencil, Plus, Scale, Shirt, Wallet,
} from 'lucide-react';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import usePricing from '../lib/usePricing';
import { CONTACT, PICKUP_SLOTS, PIECE_CATALOG } from '../lib/constants';
import { apiError, formatDate, formatHour, formatINR } from '../lib/format';
import { Alert, Field, Spinner } from '../components/ui';
import { CopyButton, StatusTimeline } from '../components/orders';

const STEPS = ['What', 'When', 'Where', 'Review'];
const DRAFT_KEY = 'uw-booking-draft';

/* ---------- helpers ---------- */
const nextDays = (n = 7) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return d;
  });

// A slot can be booked if it starts at least 1 hour from now.
const slotOpen = (day, slot) => {
  const start = new Date(day);
  start.setHours(slot.start, 0, 0, 0);
  return start.getTime() - Date.now() > 60 * 60 * 1000;
};

// Local YYYY-MM-DD (toISOString would shift to UTC and give the previous day in IST).
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hasSavedAddress = (a) => Boolean(a?.street && a?.area);
const newAddress = (d) => ({ street: d.street.trim(), area: d.area.trim(), city: 'Nallasopara', pincode: d.pincode });
const savedAddressText = (a) => [a?.street, a?.area, a?.city].filter(Boolean).join(', ') + (a?.pincode ? ` – ${a.pincode}` : '');

function loadDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || null;
  } catch {
    return null;
  }
}

/* ---------- progress ---------- */
function Progress({ step, onJump }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Booking steps">
      {STEPS.map((label, i) => {
        const done = i < step;
        const active = i === step;
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <button
              type="button"
              disabled={!done}
              onClick={() => onJump(i)}
              className={`flex items-center gap-2 rounded-full text-sm font-medium ${done ? 'cursor-pointer text-brand-700 hover:underline' : active ? 'text-ink' : 'text-slate-400'}`}
              aria-current={active ? 'step' : undefined}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${done ? 'bg-brand-600 text-white' : active ? 'bg-ink text-white' : 'bg-slate-200 text-slate-500'}`}>
                {done ? <Check size={14} strokeWidth={3} /> : i + 1}
              </span>
              <span className={active ? '' : 'hidden sm:inline'}>{label}</span>
            </button>
            {i < STEPS.length - 1 && <span className={`h-0.5 flex-1 rounded ${done ? 'bg-brand-600' : 'bg-slate-200'}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

function Stepper({ value, onDec, onInc, label }) {
  return (
    <div className="flex items-center rounded-xl border border-slate-300 bg-white" role="group" aria-label={label}>
      <button type="button" onClick={onDec} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-l-xl text-slate-700 hover:bg-slate-100" aria-label={`Remove one ${label}`}>
        <Minus size={16} />
      </button>
      <span className="w-8 text-center font-semibold text-ink" aria-live="polite">{value}</span>
      <button type="button" onClick={onInc} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-r-xl text-slate-700 hover:bg-slate-100" aria-label={`Add one ${label}`}>
        <Plus size={16} />
      </button>
    </div>
  );
}

/* ---------- step 1: what ---------- */
function StepWhat({ draft, set, services, errors }) {
  const [tab, setTab] = useState('clothing');
  const qty = (name) => draft.items.find((i) => i.name === name)?.quantity || 0;
  const setQty = (item, q) => {
    const rest = draft.items.filter((i) => i.name !== item.name);
    set({ items: q > 0 ? [...rest, { ...item, quantity: q }] : rest });
  };
  const countIn = (cat) => cat.items.reduce((n, it) => n + qty(it.name), 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">What do you need cleaned?</h2>
        <p className="mt-1 text-slate-600">Pay by weight for everyday laundry, or per piece for special items.</p>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1" role="tablist" aria-label="Pricing method">
        {[
          { id: 'per-kg', label: 'By weight', sub: 'Best for bulk', icon: Scale },
          { id: 'per-piece', label: 'By piece', sub: 'Special items', icon: Shirt },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={draft.mode === m.id}
            onClick={() => set({ mode: m.id })}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-3 text-left transition-colors ${draft.mode === m.id ? 'bg-white shadow-soft' : 'text-slate-600 hover:text-ink'}`}
          >
            <m.icon size={20} className={draft.mode === m.id ? 'text-brand-600' : ''} />
            <span>
              <span className="block text-sm font-semibold text-ink">{m.label}</span>
              <span className="block text-xs text-slate-500">{m.sub}</span>
            </span>
          </button>
        ))}
      </div>

      {draft.mode === 'per-kg' ? (
        <>
          <fieldset>
            <legend className="label">Service</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {services.map((s) => {
                const on = draft.serviceType === s.id;
                return (
                  <label key={s.id} className={`relative flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition-colors ${on ? 'border-brand-600 bg-brand-50/60' : 'border-slate-200 hover:border-slate-300'}`}>
                    <input type="radio" name="service" className="sr-only" checked={on} onChange={() => set({ serviceType: s.id })} />
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${on ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      {s.id === 'wash-dry' ? <Droplets size={20} /> : <Shirt size={20} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-ink">{s.name}</span>
                        <span className="font-semibold text-ink">{formatINR(s.price)}<span className="text-sm font-normal text-slate-500">/kg</span></span>
                      </span>
                      <span className="mt-0.5 block text-sm text-slate-600">{s.blurb}</span>
                    </span>
                    {s.popular && <span className="absolute -top-2.5 right-4 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-semibold text-white">Popular</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <span className="label" id="w-label">Approximate weight</span>
            <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3" role="group" aria-labelledby="w-label">
                <button type="button" onClick={() => set({ kg: Math.max(1, draft.kg - 1) })} className="btn-secondary h-12 w-12 p-0" aria-label="Decrease weight"><Minus size={18} /></button>
                <div className="w-20 text-center">
                  <span className="font-display text-3xl font-semibold text-ink">{draft.kg}</span>
                  <span className="ml-1 text-slate-500">kg</span>
                </div>
                <button type="button" onClick={() => set({ kg: Math.min(50, draft.kg + 1) })} className="btn-secondary h-12 w-12 p-0" aria-label="Increase weight"><Plus size={18} /></button>
              </div>
              <div className="flex flex-wrap gap-2">
                {[{ kg: 3, l: 'Small bag' }, { kg: 5, l: '1 week, 1 person' }, { kg: 10, l: 'Family load' }].map((p) => (
                  <button key={p.kg} type="button" onClick={() => set({ kg: p.kg })} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${draft.kg === p.kg ? 'border-brand-600 bg-brand-50 text-brand-800' : 'border-slate-300 text-slate-600 hover:border-slate-400'}`}>
                    {p.l} · {p.kg} kg
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-2 flex items-start gap-2 text-sm text-slate-600">
              <Scale size={16} className="mt-0.5 shrink-0 text-fresh-600" />
              A rough guess is fine. We weigh everything at your doorstep, and you pay for the actual weight.
            </p>
          </div>
        </>
      ) : (
        <div>
          <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Item category">
            {PIECE_CATALOG.map((c) => {
              const n = countIn(c);
              return (
                <button key={c.id} type="button" role="tab" aria-selected={tab === c.id} onClick={() => setTab(c.id)}
                  className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${tab === c.id ? 'bg-ink text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                  {c.label}
                  {n > 0 && <span className={`rounded-full px-1.5 text-xs ${tab === c.id ? 'bg-white text-ink' : 'bg-brand-600 text-white'}`}>{n}</span>}
                </button>
              );
            })}
          </div>
          <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
            {PIECE_CATALOG.find((c) => c.id === tab).items.map((item) => {
              const q = qty(item.name);
              return (
                <li key={item.name} className={`flex items-center justify-between gap-3 px-4 py-3 ${q ? 'bg-brand-50/40' : ''}`}>
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{item.name}</p>
                    <p className="text-sm text-slate-500">{formatINR(item.price)}{item.unit ? ` / ${item.unit}` : ' / piece'}</p>
                  </div>
                  {q === 0 ? (
                    <button type="button" onClick={() => setQty(item, 1)} className="btn-secondary min-h-[40px] px-4 text-sm"><Plus size={16} /> Add</button>
                  ) : (
                    <Stepper value={q} label={item.name} onDec={() => setQty(item, q - 1)} onInc={() => setQty(item, q + 1)} />
                  )}
                </li>
              );
            })}
          </ul>
          {errors.items && <Alert className="mt-3">{errors.items}</Alert>}
        </div>
      )}
    </div>
  );
}

/* ---------- step 2: when ---------- */
function StepWhen({ draft, set, errors }) {
  const days = useMemo(() => nextDays(7), []);
  const openDays = days.filter((d) => PICKUP_SLOTS.some((s) => slotOpen(d, s)));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">When should we pick up?</h2>
        <p className="mt-1 text-slate-600">Choose a 2-hour window. Delivery is usually within 24 hours of pickup.</p>
      </div>

      <fieldset>
        <legend className="label">Day</legend>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
          {openDays.map((d, i) => {
            const k = dayKey(d);
            const on = draft.day === k;
            const isToday = d.toDateString() === new Date().toDateString();
            const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
            const top = isToday ? 'Today' : d.toDateString() === tomorrow.toDateString() ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short' });
            return (
              <label key={k} className={`flex w-[76px] shrink-0 cursor-pointer flex-col items-center rounded-2xl border-2 py-3 transition-colors ${on ? 'border-brand-600 bg-brand-50' : 'border-slate-200 hover:border-slate-300'}`}>
                <input type="radio" name="day" className="sr-only" checked={on} onChange={() => set({ day: k, slot: null })} />
                <span className={`text-xs font-medium ${on ? 'text-brand-700' : 'text-slate-500'}`}>{top}</span>
                <span className="font-display text-2xl font-semibold text-ink">{d.getDate()}</span>
                <span className="text-xs text-slate-500">{d.toLocaleDateString('en-IN', { month: 'short' })}</span>
                {i === 0 && !on && <span className="sr-only">earliest available</span>}
              </label>
            );
          })}
        </div>
        {errors.day && <p className="mt-1 text-sm text-red-600">{errors.day}</p>}
      </fieldset>

      {draft.day && (
        <fieldset className="animate-fade-up">
          <legend className="label">Time window</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PICKUP_SLOTS.map((s) => {
              const day = new Date(`${draft.day}T00:00:00`);
              const open = slotOpen(day, s);
              const on = draft.slot === s.start;
              return (
                <label key={s.start} className={`flex min-h-[52px] items-center justify-center rounded-xl border-2 text-sm font-medium transition-colors ${!open ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through' : on ? 'cursor-pointer border-brand-600 bg-brand-50 text-brand-800' : 'cursor-pointer border-slate-200 text-ink hover:border-slate-300'}`}>
                  <input type="radio" name="slot" className="sr-only" disabled={!open} checked={on} onChange={() => set({ slot: s.start })} />
                  {formatHour(s.start)} – {formatHour(s.end)}
                </label>
              );
            })}
          </div>
          {errors.slot && <p className="mt-2 text-sm text-red-600">{errors.slot}</p>}
        </fieldset>
      )}
    </div>
  );
}

/* ---------- step 3: where ---------- */
function StepWhere({ draft, set, user, errors }) {
  const saved = hasSavedAddress(user?.address);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');

  const locate = () => {
    if (!navigator.geolocation) return setLocError('Location is not supported on this device.');
    setLocating(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        let address = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const j = await r.json();
          if (j.display_name) address = j.display_name;
        } catch {
          /* keep coordinates */
        }
        set({ location: { latitude, longitude, address, timestamp: new Date().toISOString() } });
        setLocating(false);
      },
      () => {
        setLocError("We couldn't get your location. You can allow it in browser settings, or skip this step. Your address is enough.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Where should we come?</h2>
        <p className="mt-1 text-slate-600">Free pickup and delivery within {CONTACT.serviceRadius}.</p>
      </div>

      <fieldset className="space-y-3">
        <legend className="label">Pickup address</legend>
        {saved && (
          <label className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition-colors ${draft.useSaved ? 'border-brand-600 bg-brand-50/60' : 'border-slate-200 hover:border-slate-300'}`}>
            <input type="radio" name="addr" className="mt-1 h-4 w-4 accent-brand-600" checked={draft.useSaved} onChange={() => set({ useSaved: true })} />
            <span>
              <span className="flex items-center gap-2 font-semibold text-ink"><HomeIcon size={16} /> Saved address</span>
              <span className="mt-0.5 block text-sm text-slate-600">{savedAddressText(user.address)}</span>
            </span>
          </label>
        )}
        <label className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition-colors ${!draft.useSaved ? 'border-brand-600 bg-brand-50/60' : 'border-slate-200 hover:border-slate-300'}`}>
          <input type="radio" name="addr" className="mt-1 h-4 w-4 accent-brand-600" checked={!draft.useSaved} onChange={() => set({ useSaved: false })} />
          <span>
            <span className="flex items-center gap-2 font-semibold text-ink"><MapPin size={16} /> {saved ? 'A different address' : 'Enter pickup address'}</span>
            <span className="mt-0.5 block text-sm text-slate-600">House/flat, building, street and area</span>
          </span>
        </label>
      </fieldset>

      {!draft.useSaved && (
        <div className="space-y-4 animate-fade-up">
          <Field label="Flat / house no., building, street" error={errors.street}>
            {(p) => (
              <input {...p} autoComplete="address-line1" className={`input-field ${errors.street ? 'input-error' : ''}`}
                placeholder="e.g. Flat 302, Sai Krupa Bldg, Station Road" value={draft.street} onChange={(e) => set({ street: e.target.value })} />
            )}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Area / locality" error={errors.area}>
              {(p) => (
                <input {...p} autoComplete="address-level3" className={`input-field ${errors.area ? 'input-error' : ''}`}
                  placeholder="e.g. Nallasopara West" value={draft.area} onChange={(e) => set({ area: e.target.value })} />
              )}
            </Field>
            <Field label="Pincode" error={errors.pincode}>
              {(p) => (
                <input {...p} inputMode="numeric" autoComplete="postal-code" maxLength={6} className={`input-field ${errors.pincode ? 'input-error' : ''}`}
                  placeholder="401203" value={draft.pincode} onChange={(e) => set({ pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })} />
              )}
            </Field>
          </div>
          <Field label="Landmark" optional>
            {(p) => <input {...p} className="input-field" placeholder="e.g. Opposite D-Mart" value={draft.landmark} onChange={(e) => set({ landmark: e.target.value })} />}
          </Field>
          <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
            <input type="checkbox" className="h-5 w-5 rounded accent-brand-600" checked={draft.saveAddress} onChange={(e) => set({ saveAddress: e.target.checked })} />
            Save as my address for next time
          </label>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-semibold text-ink"><Crosshair size={18} className="text-brand-600" /> Pin exact location <span className="text-sm font-normal text-slate-500">(recommended)</span></p>
            <p className="mt-0.5 text-sm text-slate-600">{draft.location ? draft.location.address : 'Helps our partner find your door faster.'}</p>
          </div>
          <button type="button" onClick={locate} disabled={locating} className={draft.location ? 'btn-ghost min-h-[40px] text-sm' : 'btn-secondary min-h-[40px] text-sm'}>
            {locating ? <><Spinner size={16} /> Locating…</> : draft.location ? 'Update' : 'Use my location'}
          </button>
        </div>
        {draft.location && (
          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
            <iframe title="Your pinned location" width="100%" height="180" loading="lazy" style={{ border: 0 }}
              src={`https://www.google.com/maps?q=${draft.location.latitude},${draft.location.longitude}&z=16&output=embed`} />
          </div>
        )}
        {locError && <Alert tone="warn" className="mt-3">{locError}</Alert>}
      </div>

      <Field label="Instructions for us" optional hint="e.g. ring the bell twice, wash dark clothes separately, no starch">
        {(p) => <textarea {...p} rows={2} className="input-field" value={draft.notes} onChange={(e) => set({ notes: e.target.value })} />}
      </Field>
    </div>
  );
}

/* ---------- step 4: review ---------- */
function StepReview({ draft, user, total, services, goTo }) {
  const svc = services.find((s) => s.id === draft.serviceType);
  const slot = PICKUP_SLOTS.find((s) => s.start === draft.slot);
  const Section = ({ title, step, children }) => (
    <div className="rounded-2xl border border-slate-200 p-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
        <button type="button" onClick={() => goTo(step)} className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg px-2 text-sm font-medium text-brand-700 hover:bg-brand-50"><Pencil size={14} /> Edit</button>
      </div>
      {children}
    </div>
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Review & confirm</h2>
        <p className="mt-1 text-slate-600">Check the details. You won't pay anything now.</p>
      </div>

      <Section title="Service" step={0}>
        {draft.mode === 'per-kg' ? (
          <div className="flex justify-between text-ink"><span>{svc?.name} · ~{draft.kg} kg × {formatINR(svc?.price)}</span><span className="font-semibold">{formatINR(total)}</span></div>
        ) : (
          <ul className="space-y-1.5">
            {draft.items.map((i) => (
              <li key={i.name} className="flex justify-between text-ink"><span>{i.name} <span className="text-slate-500">× {i.quantity}</span></span><span>{formatINR(i.price * i.quantity)}</span></li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Pickup" step={1}>
        <p className="text-ink">{formatDate(`${draft.day}T00:00:00`, { weekday: 'long', year: undefined })} · {formatHour(slot.start)} – {formatHour(slot.end)}</p>
      </Section>

      <Section title="Address" step={2}>
        <p className="text-ink">{draft.useSaved ? savedAddressText(user.address) : savedAddressText(newAddress(draft))}</p>
        {!draft.useSaved && draft.landmark && <p className="text-sm text-slate-500">Landmark: {draft.landmark}</p>}
        <p className={`mt-1 text-sm ${draft.location ? 'text-fresh-700' : 'text-slate-500'}`}>{draft.location ? '✓ Exact location pinned' : 'Location not pinned'}</p>
        {draft.notes && <p className="mt-2 rounded-lg bg-slate-50 p-2 text-sm text-slate-600">“{draft.notes}”</p>}
      </Section>

      <div className="flex items-start gap-3 rounded-2xl bg-fresh-50 p-4 text-fresh-700">
        <Wallet size={22} className="mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold">Pay after delivery</p>
          <p className="text-sm">Cash or any UPI app when your clothes come back.{draft.mode === 'per-kg' && ' Final amount is based on the weight measured at pickup.'}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- success ---------- */
function Success({ order }) {
  return (
    <div className="container-page max-w-xl py-10 sm:py-16">
      <div className="text-center animate-fade-up">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 size={36} /></div>
        <h1 className="mt-5 text-3xl font-semibold">Pickup booked!</h1>
        <p className="mt-2 text-slate-600">We'll be at your door on <span className="font-medium text-ink">{formatDate(order.pickupDate, { weekday: 'long', year: undefined })}</span>.</p>
      </div>
      <div className="card mt-8 space-y-5">
        <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
          <div>
            <p className="text-sm text-slate-500">Order number</p>
            <p className="font-mono text-lg font-semibold text-ink">{order.orderNumber}</p>
          </div>
          <CopyButton text={order.orderNumber} />
        </div>
        <StatusTimeline status={order.status} />
        <div className="flex justify-between border-t border-slate-100 pt-4">
          <span className="text-slate-600">{order.pricingMode === 'per-kg' ? 'Estimated total' : 'Total'}</span>
          <span className="text-lg font-semibold text-ink">{formatINR(order.totalPrice)} <span className="text-sm font-normal text-slate-500">· pay after delivery</span></span>
        </div>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/dashboard" className="btn-primary btn-lg">View my orders</Link>
        <Link to={`/track/${order.orderNumber}`} className="btn-secondary btn-lg">Track this order</Link>
      </div>
      <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-3 w-full"><MessageCircle size={18} /> Questions? WhatsApp us</a>
    </div>
  );
}

/* ---------- page ---------- */
export default function BookNow() {
  const { user, updateUser } = useAuthStore();
  const services = usePricing();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const [draft, setDraft] = useState(() => {
    const base = {
      mode: 'per-kg', serviceType: 'wash-iron', kg: 5, items: [], day: null, slot: null,
      useSaved: hasSavedAddress(user?.address), street: '', area: '', pincode: '', landmark: '', saveAddress: !hasSavedAddress(user?.address), location: null, notes: '',
    };
    const reorder = location.state?.reorder;
    if (reorder) {
      return {
        ...base,
        mode: reorder.pricingMode === 'per-piece' ? 'per-piece' : 'per-kg',
        serviceType: reorder.serviceType !== 'per-piece' ? reorder.serviceType : base.serviceType,
        kg: Math.max(1, Math.round(reorder.totalWeight || 5)),
        items: reorder.pricingMode === 'per-piece' ? (reorder.items || []).map(({ name, price, unit, quantity }) => ({ name, price, unit, quantity })) : [],
      };
    }
    const fromQuery = {};
    if (['wash-dry', 'wash-iron'].includes(params.get('service'))) fromQuery.serviceType = params.get('service');
    if (Number(params.get('kg')) > 0) fromQuery.kg = Math.min(50, Number(params.get('kg')));
    if (Object.keys(fromQuery).length) return { ...base, ...fromQuery };
    const saved = loadDraft();
    return saved ? { ...base, ...saved, day: null, slot: null } : base;
  });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [created, setCreated] = useState(null);

  const set = (patch) => {
    setDraft((d) => ({ ...d, ...patch }));
    setErrors({});
  };

  useEffect(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  const svc = services.find((s) => s.id === draft.serviceType);
  const pieceCount = draft.items.reduce((n, i) => n + i.quantity, 0);
  const total = draft.mode === 'per-kg' ? (svc?.price || 0) * draft.kg : draft.items.reduce((n, i) => n + i.price * i.quantity, 0);

  const validate = (s) => {
    const e = {};
    if (s === 0 && draft.mode === 'per-piece' && pieceCount === 0) e.items = 'Add at least one item to continue.';
    if (s === 1) {
      if (!draft.day) e.day = 'Choose a pickup day.';
      else if (draft.slot == null) e.slot = 'Choose a time window.';
      else if (!slotOpen(new Date(`${draft.day}T00:00:00`), { start: draft.slot })) e.slot = 'That window has passed. Please choose another.';
    }
    if (s === 2 && !draft.useSaved) {
      if (draft.street.trim().length < 4) e.street = 'Enter your flat/house number and building.';
      if (draft.area.trim().length < 3) e.area = 'Enter your area or locality.';
      if (draft.pincode && draft.pincode.length !== 6) e.pincode = 'Pincode should be 6 digits.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => validate(step) && setStep((s) => Math.min(3, s + 1));
  const back = () => (step === 0 ? navigate(-1) : setStep((s) => s - 1));
  const goTo = (i) => setStep(i);

  const submit = async () => {
    for (const s of [0, 1, 2]) {
      if (!validate(s)) return setStep(s);
    }
    setSubmitting(true);
    setSubmitError('');
    const pickup = new Date(`${draft.day}T00:00:00`);
    pickup.setHours(draft.slot, 0, 0, 0);
    const slot = PICKUP_SLOTS.find((s) => s.start === draft.slot);
    const windowNote = `Pickup window: ${formatHour(slot.start)} – ${formatHour(slot.end)}`;
    const a = user?.address || {};

    try {
      const { data } = await api.post('/orders', {
        pricingMode: draft.mode,
        serviceType: draft.mode === 'per-piece' ? 'per-piece' : draft.serviceType,
        totalWeight: draft.mode === 'per-kg' ? draft.kg : 0,
        items: draft.mode === 'per-piece' ? draft.items : [{ type: 'clothes', weight: draft.kg }],
        totalPrice: total,
        pickupAddress: draft.useSaved
          ? { ...a, fullAddress: savedAddressText(a) }
          : { ...newAddress(draft), fullAddress: savedAddressText(newAddress(draft)), landmark: draft.landmark.trim() },
        liveLocation: draft.location || undefined,
        pickupDate: pickup.toISOString(),
        specialInstructions: [windowNote, draft.notes.trim()].filter(Boolean).join('\n'),
      });
      sessionStorage.removeItem(DRAFT_KEY);
      if (!draft.useSaved && draft.saveAddress) {
        // Best-effort: remember this address on the profile for faster rebooking.
        api.patch('/auth/profile', { address: newAddress(draft) }).then(({ data: u }) => updateUser(u)).catch(() => {});
      }
      setCreated(data);
    } catch (err) {
      setSubmitError(apiError(err, "We couldn't place your order. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  if (created) return <Success order={created} />;

  const summaryLine =
    draft.mode === 'per-kg' ? `${svc?.name} · ~${draft.kg} kg` : pieceCount ? `${pieceCount} item${pieceCount > 1 ? 's' : ''}` : 'No items yet';

  return (
    <div className="bg-slate-50 pb-32 lg:pb-12">
      <div className="border-b border-slate-200 bg-white">
        <div className="container-page max-w-5xl py-4">
          <Progress step={step} onJump={goTo} />
        </div>
      </div>

      <div className="container-page grid max-w-5xl gap-6 py-6 sm:py-8 lg:grid-cols-[1fr_320px]">
        <div className="card animate-fade-up" key={step}>
          {step === 0 && <StepWhat draft={draft} set={set} services={services} errors={errors} />}
          {step === 1 && <StepWhen draft={draft} set={set} errors={errors} />}
          {step === 2 && <StepWhere draft={draft} set={set} user={user} errors={errors} />}
          {step === 3 && <StepReview draft={draft} user={user} total={total} services={services} goTo={goTo} />}
          {submitError && <Alert className="mt-5">{submitError}</Alert>}

          <div className="mt-8 hidden items-center justify-between gap-3 lg:flex">
            <button type="button" onClick={back} className="btn-ghost"><ArrowLeft size={18} /> Back</button>
            {step < 3 ? (
              <button type="button" onClick={next} className="btn-primary btn-lg min-w-[180px]">Continue <ArrowRight size={18} /></button>
            ) : (
              <button type="button" onClick={submit} disabled={submitting} className="btn-primary btn-lg min-w-[220px]">
                {submitting ? <><Spinner size={18} /> Booking…</> : 'Confirm pickup'}
              </button>
            )}
          </div>
        </div>

        {/* Desktop summary */}
        <aside className="hidden lg:block">
          <div className="card sticky top-24 space-y-4">
            <h2 className="flex items-center gap-2 text-base font-semibold"><Package size={18} /> Your order</h2>
            <div className="text-sm text-slate-600">{summaryLine}</div>
            {draft.mode === 'per-piece' && pieceCount > 0 && (
              <ul className="space-y-1 text-sm">
                {draft.items.map((i) => <li key={i.name} className="flex justify-between"><span className="text-slate-700">{i.name} × {i.quantity}</span><span>{formatINR(i.price * i.quantity)}</span></li>)}
              </ul>
            )}
            {draft.day && draft.slot != null && (
              <p className="text-sm text-slate-600">Pickup: {formatDate(`${draft.day}T00:00:00`, { weekday: 'short', year: undefined })}, {formatHour(draft.slot)}</p>
            )}
            <div className="flex items-end justify-between border-t border-slate-100 pt-4">
              <span className="text-sm text-slate-500">{draft.mode === 'per-kg' ? 'Estimated' : 'Total'}</span>
              <span className="font-display text-2xl font-semibold text-ink">{formatINR(total)}</span>
            </div>
            <p className="text-xs text-slate-500">Free pickup & delivery · Pay after delivery</p>
          </div>
        </aside>
      </div>

      {/* Mobile sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(15,23,42,0.06)] lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button type="button" onClick={back} className="btn-secondary h-[52px] w-[52px] shrink-0 p-0" aria-label="Back"><ArrowLeft size={20} /></button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-slate-500">{summaryLine}</p>
            <p className="font-display text-xl font-semibold text-ink">{formatINR(total)}</p>
          </div>
          {step < 3 ? (
            <button type="button" onClick={next} className="btn-primary btn-lg shrink-0">Continue <ArrowRight size={18} /></button>
          ) : (
            <button type="button" onClick={submit} disabled={submitting} className="btn-primary btn-lg shrink-0">
              {submitting ? <Spinner size={18} /> : 'Confirm pickup'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
