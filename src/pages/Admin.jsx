import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, IndianRupee, MapPin, Package, Phone, RefreshCw, Search, Trash2, Users } from 'lucide-react';
import api from '../api/axios';
import { ORDER_STATUSES, serviceLabel, statusLabel } from '../lib/constants';
import { apiError, formatDate, formatDateTime, formatINR } from '../lib/format';
import { Alert, ConfirmDialog, EmptyState, Modal, Skeleton, Spinner, StatusBadge, useToast } from '../components/ui';
import { OrderDetails } from '../components/orders';

const ALL_STATUSES = [...ORDER_STATUSES.map((s) => s.key), 'cancelled'];
const nextStatus = (s) => {
  const i = ORDER_STATUSES.findIndex((x) => x.key === s);
  return i >= 0 && i < ORDER_STATUSES.length - 1 ? ORDER_STATUSES[i + 1] : null;
};

function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}><Icon size={20} /></span>
        <div className="min-w-0">
          <p className="truncate text-sm text-slate-500">{label}</p>
          <p className="font-display text-xl font-semibold text-ink sm:text-2xl">{value}</p>
        </div>
      </div>
    </div>
  );
}

function StatusSelect({ order, onChange, busy }) {
  return (
    <select
      aria-label={`Status for order ${order.orderNumber}`}
      value={order.status}
      disabled={busy}
      onChange={(e) => onChange(order, e.target.value)}
      className="min-h-[40px] cursor-pointer rounded-lg border border-slate-300 bg-white px-2 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
    >
      {ALL_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
    </select>
  );
}

export default function Admin() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('orders');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('open');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = async (soft) => {
    soft ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const [s, o, u] = await Promise.all([api.get('/admin/stats'), api.get('/admin/orders'), api.get('/admin/users')]);
      setStats(s.data);
      setOrders(o.data);
      setUsers(u.data);
    } catch (err) {
      setError(apiError(err, "Couldn't load admin data."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const counts = useMemo(() => {
    const c = { all: orders.length, open: 0 };
    orders.forEach((o) => {
      c[o.status] = (c[o.status] || 0) + 1;
      if (!['delivered', 'cancelled'].includes(o.status)) c.open += 1;
    });
    return c;
  }, [orders]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter === 'open' && ['delivered', 'cancelled'].includes(o.status)) return false;
      if (!['all', 'open'].includes(statusFilter) && o.status !== statusFilter) return false;
      if (!term) return true;
      return [o.orderNumber, o.userId?.name, o.userId?.phone, o.userId?.email, o.pickupAddress?.fullAddress].some((f) => f?.toLowerCase().includes(term));
    });
  }, [orders, statusFilter, q]);

  const filteredUsers = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? users.filter((u) => [u.name, u.email, u.phone].some((f) => f?.toLowerCase().includes(term))) : users;
  }, [users, q]);

  const updateStatus = async (order, status) => {
    setBusyId(order._id);
    const prev = orders;
    setOrders((os) => os.map((o) => (o._id === order._id ? { ...o, status } : o)));
    if (selected?._id === order._id) setSelected((s) => ({ ...s, status }));
    try {
      await api.patch(`/admin/orders/${order._id}`, { status });
      toast(`#${order.orderNumber.slice(-6)} → ${statusLabel(status)}`);
      api.get('/admin/stats').then(({ data }) => setStats(data)).catch(() => {});
    } catch (err) {
      setOrders(prev);
      toast(apiError(err, 'Status update failed'), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/admin/orders/${toDelete._id}`);
      setOrders((os) => os.filter((o) => o._id !== toDelete._id));
      if (selected?._id === toDelete._id) setSelected(null);
      toast('Order deleted');
      setToDelete(null);
    } catch (err) {
      toast(apiError(err, 'Delete failed'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const chips = [['open', 'Open'], ...ORDER_STATUSES.map((s) => [s.key, s.short]), ['cancelled', 'Cancelled'], ['all', 'All']];

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="container-page">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold sm:text-3xl">Admin</h1>
            <p className="mt-1 text-slate-600">Orders, customers and business at a glance</p>
          </div>
          <button onClick={() => fetchAll(true)} disabled={refreshing} className="btn-secondary">
            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {error && <Alert className="mb-6">{error}</Alert>}

        <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {loading ? (
            [0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-[84px] rounded-2xl" />)
          ) : (
            <>
              <Stat icon={Clock} label="Pending pickup" value={stats?.pendingOrders ?? 0} tone="bg-amber-50 text-amber-700" />
              <Stat icon={Package} label="Open orders" value={counts.open} tone="bg-brand-50 text-brand-700" />
              <Stat icon={CheckCircle2} label="Delivered" value={stats?.completedOrders ?? 0} tone="bg-emerald-50 text-emerald-700" />
              <Stat icon={Users} label="Customers" value={stats?.totalUsers ?? 0} tone="bg-violet-50 text-violet-700" />
              <div className="col-span-2 lg:col-span-1"><Stat icon={IndianRupee} label="Revenue (delivered)" value={formatINR(stats?.totalRevenue)} tone="bg-fresh-50 text-fresh-700" /></div>
            </>
          )}
        </div>

        <div className="card p-0">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1" role="tablist">
              {[['orders', `Orders (${orders.length})`], ['users', `Customers (${users.length})`]].map(([k, l]) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold ${tab === k ? 'bg-white text-ink shadow-sm' : 'text-slate-600'}`}>{l}</button>
              ))}
            </div>
            <div className="relative sm:w-80">
              <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} className="input-field min-h-[44px] py-2 pl-10 text-sm" placeholder={tab === 'orders' ? 'Search order #, name, phone, address' : 'Search name, email, phone'} aria-label="Search" />
            </div>
          </div>

          {tab === 'orders' && (
            <>
              <div className="flex gap-2 overflow-x-auto border-b border-slate-100 px-4 py-3">
                {chips.map(([k, l]) => (
                  <button key={k} onClick={() => setStatusFilter(k)} aria-pressed={statusFilter === k}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${statusFilter === k ? 'bg-ink text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                    {l} <span className={statusFilter === k ? 'text-slate-300' : 'text-slate-400'}>{counts[k] || 0}</span>
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="space-y-3 p-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
              ) : filtered.length === 0 ? (
                <EmptyState icon={Package} title="No orders here">{q ? 'Try a different search.' : 'Orders matching this filter will appear here.'}</EmptyState>
              ) : (
                <>
                  {/* Desktop table */}
                  <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Order</th>
                          <th className="px-4 py-3 font-semibold">Customer</th>
                          <th className="px-4 py-3 font-semibold">Pickup</th>
                          <th className="px-4 py-3 font-semibold">Items</th>
                          <th className="px-4 py-3 text-right font-semibold">Amount</th>
                          <th className="px-4 py-3 font-semibold">Status</th>
                          <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filtered.map((o) => {
                          const nx = nextStatus(o.status);
                          return (
                            <tr key={o._id} className="align-top hover:bg-slate-50/70">
                              <td className="px-4 py-3">
                                <button onClick={() => setSelected(o)} className="cursor-pointer font-mono font-semibold text-brand-700 hover:underline">#{o.orderNumber.slice(-8)}</button>
                                <p className="text-xs text-slate-500">{formatDateTime(o.createdAt)}</p>
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-medium text-ink">{o.userId?.name || '—'}</p>
                                {o.userId?.phone && <a href={`tel:${o.userId.phone}`} className="text-xs text-slate-500 hover:text-brand-700">{o.userId.phone}</a>}
                              </td>
                              <td className="max-w-[260px] px-4 py-3">
                                <p className="font-medium text-ink">{formatDateTime(o.pickupDate)}</p>
                                <p className="line-clamp-2 text-xs text-slate-500">{o.pickupAddress?.fullAddress}</p>
                                {o.liveLocation?.latitude && (
                                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${o.liveLocation.latitude},${o.liveLocation.longitude}`} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"><MapPin size={12} /> Navigate</a>
                                )}
                              </td>
                              <td className="px-4 py-3 text-slate-700">
                                {o.pricingMode === 'per-piece'
                                  ? <>{(o.items || []).slice(0, 2).map((i) => `${i.name} ×${i.quantity}`).join(', ')}{o.items?.length > 2 && <span className="text-slate-400"> +{o.items.length - 2}</span>}</>
                                  : <>{serviceLabel(o)} · {o.totalWeight} kg</>}
                              </td>
                              <td className="px-4 py-3 text-right font-semibold text-ink">{formatINR(o.totalPrice)}</td>
                              <td className="px-4 py-3"><StatusSelect order={o} onChange={updateStatus} busy={busyId === o._id} /></td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-1">
                                  {nx && (
                                    <button onClick={() => updateStatus(o, nx.key)} disabled={busyId === o._id} className="btn-secondary min-h-[36px] whitespace-nowrap px-3 text-xs" title={`Mark as ${nx.label}`}>
                                      {busyId === o._id ? <Spinner size={14} /> : <>{nx.short} <ArrowRight size={14} /></>}
                                    </button>
                                  )}
                                  <button onClick={() => setToDelete(o)} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete order ${o.orderNumber}`}><Trash2 size={16} /></button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <ul className="divide-y divide-slate-100 lg:hidden">
                    {filtered.map((o) => {
                      const nx = nextStatus(o.status);
                      return (
                        <li key={o._id} className="space-y-3 p-4">
                          <button onClick={() => setSelected(o)} className="flex w-full cursor-pointer items-start justify-between gap-3 text-left">
                            <div className="min-w-0">
                              <p className="font-semibold text-ink">{o.userId?.name || '—'}</p>
                              <p className="text-sm text-slate-500">#{o.orderNumber.slice(-8)} · {formatDateTime(o.pickupDate)}</p>
                              <p className="mt-1 line-clamp-1 text-sm text-slate-600">{o.pickupAddress?.fullAddress}</p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="font-semibold text-ink">{formatINR(o.totalPrice)}</p>
                              <StatusBadge status={o.status} className="mt-1" />
                            </div>
                          </button>
                          <div className="flex flex-wrap gap-2">
                            {o.userId?.phone && <a href={`tel:${o.userId.phone}`} className="btn-secondary min-h-[40px] px-3 text-sm"><Phone size={16} /> Call</a>}
                            {o.liveLocation?.latitude && <a href={`https://www.google.com/maps/dir/?api=1&destination=${o.liveLocation.latitude},${o.liveLocation.longitude}`} target="_blank" rel="noopener noreferrer" className="btn-secondary min-h-[40px] px-3 text-sm"><MapPin size={16} /> Navigate</a>}
                            {nx && <button onClick={() => updateStatus(o, nx.key)} disabled={busyId === o._id} className="btn-primary min-h-[40px] flex-1 px-3 text-sm">{busyId === o._id ? <Spinner size={16} /> : <>Mark {nx.short.toLowerCase()} <ArrowRight size={16} /></>}</button>}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </>
          )}

          {tab === 'users' && (
            loading ? <div className="space-y-3 p-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12" />)}</div> :
            filteredUsers.length === 0 ? <EmptyState icon={Users} title="No customers found" /> : (
              <ul className="divide-y divide-slate-100">
                {filteredUsers.map((u) => {
                  const n = orders.filter((o) => o.userId?._id === u._id).length;
                  return (
                    <li key={u._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-medium text-ink">{u.name}{u.role === 'admin' && <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700">Admin</span>}</p>
                        <p className="truncate text-sm text-slate-500">{u.email}</p>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-600">
                        <span>{n} order{n === 1 ? '' : 's'}</span>
                        <span className="hidden sm:inline">Joined {formatDate(u.createdAt)}</span>
                        <a href={`tel:${u.phone}`} className="btn-secondary min-h-[36px] px-3 text-xs"><Phone size={14} /> {u.phone}</a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )
          )}
        </div>
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Order details"
        size="xl"
        footer={selected && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button onClick={() => setToDelete(selected)} className="btn-ghost text-red-600 hover:bg-red-50"><Trash2 size={16} /> Delete</button>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">Status</span>
              <StatusSelect order={selected} onChange={updateStatus} busy={busyId === selected._id} />
              {nextStatus(selected.status) && (
                <button onClick={() => updateStatus(selected, nextStatus(selected.status).key)} disabled={busyId === selected._id} className="btn-primary">
                  Mark {nextStatus(selected.status).short.toLowerCase()} <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        )}
      >
        {selected && <OrderDetails order={selected} showCustomer />}
      </Modal>

      <ConfirmDialog open={!!toDelete} title="Delete this order?" confirmLabel="Delete order" busy={deleting} onCancel={() => setToDelete(null)} onConfirm={confirmDelete}>
        Order <span className="font-mono font-semibold text-ink">#{toDelete?.orderNumber}</span> for {toDelete?.userId?.name || 'this customer'} will be permanently removed. This can't be undone.
      </ConfirmDialog>
    </div>
  );
}
