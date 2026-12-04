import { useState } from 'react';
import { Check, Copy, MapPin, Navigation, Phone, Wallet, XCircle } from 'lucide-react';
import { ORDER_STATUSES, serviceLabel } from '../lib/constants';
import { formatDateTime, formatINR } from '../lib/format';
import { StatusBadge } from './ui';

export function CopyButton({ text, label = 'Copy', className = '' }) {
  const [done, setDone] = useState(false);
  const copy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 ${className}`}
      aria-label={done ? 'Copied' : `${label} ${text}`}
    >
      {done ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
      {done ? 'Copied' : label}
    </button>
  );
}

/* Progress tracker: vertical list on mobile, horizontal stepper on wider screens */
export function StatusTimeline({ status, updatedAt }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-800 ring-1 ring-inset ring-red-200">
        <XCircle size={22} className="shrink-0" />
        <div>
          <p className="font-semibold">This order was cancelled</p>
          <p className="text-sm text-red-700">Need help? Call or WhatsApp us and we'll sort it out.</p>
        </div>
      </div>
    );
  }
  const current = Math.max(0, ORDER_STATUSES.findIndex((s) => s.key === status));

  return (
    <ol className="relative grid gap-0 sm:grid-cols-5" aria-label="Order progress">
      {ORDER_STATUSES.map((step, i) => {
        const done = i < current;
        const active = i === current;
        const reached = i <= current;
        return (
          <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0 sm:flex-col sm:items-center sm:gap-3 sm:pb-0 sm:text-center">
            {/* connector */}
            {i < ORDER_STATUSES.length - 1 && (
              <>
                <span className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 sm:hidden ${i < current ? 'bg-brand-600' : 'bg-slate-200'}`} aria-hidden />
                <span className={`absolute left-[calc(50%+20px)] top-[15px] hidden h-0.5 w-[calc(100%-40px)] sm:block ${i < current ? 'bg-brand-600' : 'bg-slate-200'}`} aria-hidden />
              </>
            )}
            <span
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                done ? 'bg-brand-600 text-white' : active ? 'bg-brand-600 text-white ring-4 ring-brand-100' : 'border-2 border-slate-200 bg-white text-slate-400'
              }`}
              aria-hidden
            >
              {done ? <Check size={16} strokeWidth={3} /> : i + 1}
            </span>
            <div className="min-w-0 pt-1 sm:pt-0">
              <p className={`text-sm font-semibold ${reached ? 'text-ink' : 'text-slate-400'}`}>
                {step.label}
                {active && <span className="sr-only"> (current)</span>}
              </p>
              {active && <p className="mt-0.5 text-sm text-slate-600 sm:hidden">{step.desc}</p>}
              {active && updatedAt && <p className="mt-0.5 text-xs text-slate-500">Updated {formatDateTime(updatedAt)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-right text-sm font-medium text-ink">{children}</dd>
    </div>
  );
}

/* Full order breakdown used in customer + admin modals */
export function OrderDetails({ order, showCustomer = false }) {
  const isPiece = order.pricingMode === 'per-piece';
  const loc = order.liveLocation;
  const mapsUrl = loc?.latitude ? `https://www.google.com/maps/dir/?api=1&destination=${loc.latitude},${loc.longitude}` : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <span className="font-mono text-sm font-semibold text-ink">#{order.orderNumber}</span>
          <CopyButton text={order.orderNumber} />
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="rounded-2xl border border-slate-200 p-4 sm:p-5">
        <StatusTimeline status={order.status} updatedAt={order.updatedAt} />
      </div>

      {showCustomer && order.userId && (
        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Customer</h3>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
            <div>
              <p className="font-semibold text-ink">{order.userId.name}</p>
              <p className="text-sm text-slate-600">{order.userId.email}</p>
            </div>
            {order.userId.phone && (
              <a href={`tel:${order.userId.phone}`} className="btn-secondary min-h-[40px] px-3 text-sm">
                <Phone size={16} /> {order.userId.phone}
              </a>
            )}
          </div>
        </section>
      )}

      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Items</h3>
        <div className="rounded-xl border border-slate-200">
          {isPiece ? (
            <ul className="divide-y divide-slate-100">
              {(order.items || []).map((item, i) => (
                <li key={i} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span className="text-ink">
                    {item.name} <span className="text-slate-500">× {item.quantity}</span>
                  </span>
                  <span className="font-medium">{formatINR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="text-ink">{serviceLabel(order)}</span>
              <span className="text-slate-600">~{order.totalWeight} kg (weighed at pickup)</span>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3">
            <span className="font-semibold text-ink">{isPiece ? 'Total' : 'Estimated total'}</span>
            <span className="text-lg font-semibold text-ink">{formatINR(order.totalPrice)}</span>
          </div>
        </div>
      </section>

      <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
        <Row label="Pickup">{formatDateTime(order.pickupDate)}</Row>
        <Row label="Expected delivery">{formatDateTime(order.deliveryDate)}</Row>
        <Row label="Placed on">{formatDateTime(order.createdAt)}</Row>
        <Row label="Payment">
          <span className="inline-flex items-center gap-1.5">
            <Wallet size={15} className="text-fresh-600" /> Pay after delivery (Cash / UPI)
          </span>
        </Row>
      </dl>

      {(order.pickupAddress?.fullAddress || loc) && (
        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Pickup address</h3>
          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            {order.pickupAddress?.fullAddress && (
              <p className="flex items-start gap-2 text-sm text-ink">
                <MapPin size={18} className="mt-0.5 shrink-0 text-brand-600" />
                <span>
                  {order.pickupAddress.fullAddress}
                  {order.pickupAddress.landmark && <span className="block text-slate-500">Landmark: {order.pickupAddress.landmark}</span>}
                </span>
              </p>
            )}
            {loc?.latitude && (
              <>
                {showCustomer && (
                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <iframe
                      title="Pickup location map"
                      width="100%"
                      height="220"
                      loading="lazy"
                      style={{ border: 0 }}
                      src={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}&output=embed`}
                    />
                  </div>
                )}
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full text-sm">
                  <Navigation size={16} /> {showCustomer ? 'Navigate with Google Maps' : 'View pinned location'}
                </a>
              </>
            )}
          </div>
        </section>
      )}

      {order.specialInstructions && (
        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Instructions</h3>
          <p className="whitespace-pre-line rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{order.specialInstructions}</p>
        </section>
      )}
    </div>
  );
}
