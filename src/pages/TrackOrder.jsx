import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MessageCircle, PackageSearch, Search } from 'lucide-react';
import api from '../api/axios';
import { CONTACT, serviceLabel } from '../lib/constants';
import { formatDateTime, formatINR } from '../lib/format';
import { Alert, Skeleton, Spinner, StatusBadge } from '../components/ui';
import { CopyButton, StatusTimeline } from '../components/orders';

export default function TrackOrder() {
  const { orderNumber: fromUrl } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(fromUrl || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!fromUrl) return;
    setQuery(fromUrl);
    setLoading(true);
    setError('');
    setOrder(null);
    api
      .get(`/orders/track/${encodeURIComponent(fromUrl)}`)
      .then(({ data }) => setOrder(data))
      .catch((err) => setError(err.response?.status === 404 ? `We couldn't find order “${fromUrl}”. Check the number and try again.` : 'Something went wrong. Please try again.'))
      .finally(() => setLoading(false));
  }, [fromUrl]);

  const submit = (e) => {
    e.preventDefault();
    const n = query.trim().toUpperCase().replace(/^#/, '');
    if (n) navigate(`/track/${n}`);
  };

  return (
    <div className="min-h-[70vh] bg-slate-50 py-10 sm:py-14">
      <div className="container-page max-w-3xl">
        <div className="text-center">
          <h1 className="text-3xl font-semibold sm:text-4xl">Track your order</h1>
          <p className="mt-2 text-slate-600">Enter the order number from your booking confirmation.</p>
        </div>

        <form onSubmit={submit} className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row" role="search">
          <label htmlFor="order-no" className="sr-only">Order number</label>
          <div className="relative flex-1">
            <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input id="order-no" className="input-field pl-12 font-mono uppercase placeholder:font-sans placeholder:normal-case" placeholder="e.g. UW1733412345678" value={query}
              onChange={(e) => setQuery(e.target.value)} autoCapitalize="characters" autoComplete="off" spellCheck="false" />
          </div>
          <button type="submit" disabled={loading || !query.trim()} className="btn-primary btn-lg">{loading ? <Spinner size={18} /> : 'Track'}</button>
        </form>
        <p className="mt-3 text-center text-sm text-slate-500">Logged in? All your orders are in <Link to="/dashboard" className="font-medium text-brand-700 hover:underline">My orders</Link>.</p>

        <div className="mt-10" aria-live="polite">
          {loading && (
            <div className="card space-y-4"><Skeleton className="h-6 w-1/3" /><Skeleton className="h-16" /><Skeleton className="h-24" /></div>
          )}
          {error && (
            <div className="space-y-3">
              <Alert>{error}</Alert>
              <p className="text-center text-sm text-slate-600">Still stuck? <a href={CONTACT.whatsappHref} className="font-medium text-brand-700 hover:underline" target="_blank" rel="noopener noreferrer">WhatsApp us</a> and we'll check for you.</p>
            </div>
          )}
          {order && !loading && (
            <div className="card space-y-6 animate-fade-up">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">Order</p>
                  <div className="flex items-center gap-1"><span className="font-mono text-lg font-semibold text-ink">#{order.orderNumber}</span><CopyButton text={order.orderNumber} /></div>
                  <p className="mt-1 text-sm text-slate-600">{serviceLabel(order)}{order.pricingMode !== 'per-piece' && order.totalWeight ? ` · ~${order.totalWeight} kg` : ''}</p>
                </div>
                <div className="text-right">
                  <StatusBadge status={order.status} />
                  <p className="mt-2 font-display text-2xl font-semibold text-ink">{formatINR(order.totalPrice)}</p>
                  <p className="text-xs text-slate-500">Pay after delivery</p>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4 sm:p-5">
                <StatusTimeline status={order.status} updatedAt={order.updatedAt} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Pickup</p><p className="font-semibold text-ink">{formatDateTime(order.pickupDate)}</p></div>
                <div className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Expected delivery</p><p className="font-semibold text-ink">{formatDateTime(order.deliveryDate)}</p></div>
              </div>
              <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full"><MessageCircle size={18} /> Need help with this order?</a>
            </div>
          )}
          {!order && !loading && !error && (
            <div className="flex flex-col items-center text-center text-slate-500">
              <PackageSearch size={40} className="text-slate-300" />
              <p className="mt-3 text-sm">Your order number starts with “UW”. You'll find it on your booking confirmation.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
