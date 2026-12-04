import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, MessageCircle, Package, RotateCcw, Search } from 'lucide-react';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import { CONTACT, ORDER_STATUSES, isActiveOrder, serviceLabel } from '../lib/constants';
import { apiError, firstName, formatDate, formatDateTime, formatINR } from '../lib/format';
import { Alert, EmptyState, Modal, Skeleton, StatusBadge } from '../components/ui';
import { OrderDetails } from '../components/orders';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

function orderSummary(o) {
  if (o.pricingMode === 'per-piece') {
    const n = (o.items || []).reduce((s, i) => s + (i.quantity || 0), 0);
    return `${n} item${n === 1 ? '' : 's'}`;
  }
  return `${serviceLabel(o)} · ~${o.totalWeight} kg`;
}

function MiniProgress({ status }) {
  const idx = ORDER_STATUSES.findIndex((s) => s.key === status);
  return (
    <div className="flex gap-1" aria-hidden>
      {ORDER_STATUSES.map((s, i) => (
        <span key={s.key} className={`h-1.5 flex-1 rounded-full ${i <= idx ? 'bg-brand-600' : 'bg-slate-200'}`} />
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setError('');
    try {
      const [o, s] = await Promise.all([api.get('/orders/my-orders'), api.get('/subscriptions/my-subscription').catch(() => ({ data: null }))]);
      setOrders(o.data);
      setSubscription(s.data);
    } catch (err) {
      setError(apiError(err, "We couldn't load your orders."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const active = orders.filter(isActiveOrder);
  const shown = filter === 'active' ? active : filter === 'past' ? orders.filter((o) => !isActiveOrder(o)) : orders;
  const reorder = (o) => navigate('/book', { state: { reorder: o } });

  return (
    <div className="min-h-[70vh] bg-slate-50 pb-28 pt-8 lg:pb-12">
      <div className="container-page max-w-4xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-slate-500">{greeting()},</p>
            <h1 className="text-2xl font-semibold sm:text-3xl">{firstName(user?.name)}</h1>
          </div>
        </div>

        {error && <Alert className="mb-6">{error} <button onClick={load} className="ml-1 font-semibold underline">Retry</button></Alert>}

        {subscription?.status === 'active' && (
          <div className="mb-6 rounded-2xl bg-brand-700 p-5 text-white">
            <div className="flex items-center justify-between">
              <p className="font-semibold capitalize">{subscription.plan} plan</p>
              <p className="text-sm text-brand-100">Valid till {formatDate(subscription.endDate)}</p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
              <div className="h-full rounded-full bg-white" style={{ width: `${Math.min(100, (subscription.usedKg / subscription.totalKg) * 100)}%` }} />
            </div>
            <p className="mt-2 text-sm text-brand-100">{subscription.remainingKg} kg left of {subscription.totalKg} kg</p>
          </div>
        )}

        {/* Active orders */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-36 rounded-2xl" /><Skeleton className="h-36 rounded-2xl" /></div>
        ) : (
          active.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-3 text-lg font-semibold">In progress</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {active.map((o) => {
                  const st = ORDER_STATUSES.find((s) => s.key === o.status);
                  return (
                    <button key={o._id} onClick={() => setSelected(o)} className="card cursor-pointer text-left transition-shadow hover:shadow-soft">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-ink">{st?.label}</p>
                          <p className="mt-0.5 text-sm text-slate-600">{st?.desc}</p>
                        </div>
                        <ChevronRight size={20} className="shrink-0 text-slate-400" />
                      </div>
                      <div className="mt-4"><MiniProgress status={o.status} /></div>
                      <div className="mt-3 flex justify-between text-sm text-slate-500">
                        <span>{orderSummary(o)}</span>
                        <span>Delivery by {formatDate(o.deliveryDate, { year: undefined })}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )
        )}

        {/* History */}
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Your orders</h2>
            {orders.length > 0 && (
              <div className="flex gap-1 rounded-xl bg-slate-200/60 p-1 text-sm" role="tablist">
                {[['all', 'All'], ['active', 'Active'], ['past', 'Past']].map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className={`cursor-pointer rounded-lg px-3 py-1.5 font-medium ${filter === k ? 'bg-white text-ink shadow-sm' : 'text-slate-600'}`}>{l}</button>
                ))}
              </div>
            )}
          </div>

          <div className="card p-0">
            {loading ? (
              <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
            ) : orders.length === 0 ? (
              <EmptyState icon={Package} title="No orders yet" action={<Link to="/book" className="btn-primary btn-lg">Book your first pickup</Link>}>
                Book a free pickup and we'll handle the rest. You pay only after delivery.
              </EmptyState>
            ) : shown.length === 0 ? (
              <EmptyState icon={Search} title={`No ${filter} orders`} />
            ) : (
              <ul className="divide-y divide-slate-100">
                {shown.map((o) => (
                  <li key={o._id} className="flex items-center gap-3 px-4 py-4 sm:px-5">
                    <button onClick={() => setSelected(o)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-left">
                      <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 sm:flex"><Package size={20} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-ink">{orderSummary(o)}</span>
                          <StatusBadge status={o.status} />
                        </span>
                        <span className="mt-0.5 block truncate text-sm text-slate-500">#{o.orderNumber} · {formatDateTime(o.createdAt)}</span>
                      </span>
                      <span className="shrink-0 font-semibold text-ink">{formatINR(o.totalPrice)}</span>
                    </button>
                    {!isActiveOrder(o) && (
                      <button onClick={() => reorder(o)} className="btn-ghost min-h-[40px] shrink-0 px-3 text-sm text-brand-700" aria-label={`Book again: ${orderSummary(o)}`}>
                        <RotateCcw size={16} /><span className="hidden sm:inline">Book again</span>
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-slate-600 hover:text-brand-700">
          <MessageCircle size={16} /> Need help with an order? Chat with us
        </a>
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Order details"
        footer={
          selected && (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button className="btn-secondary" onClick={() => setSelected(null)}>Close</button>
              <button className="btn-primary" onClick={() => reorder(selected)}><RotateCcw size={16} /> Book this again</button>
            </div>
          )
        }
      >
        {selected && <OrderDetails order={selected} />}
      </Modal>
    </div>
  );
}
