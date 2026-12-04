import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, MapPin, User } from 'lucide-react';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import { apiError, formatDate, initials } from '../lib/format';
import { Alert, Field, PhoneInput, Spinner, useToast } from '../components/ui';

const fromUser = (u) => ({
  name: u?.name || '',
  phone: u?.phone || '',
  address: { street: u?.address?.street || '', area: u?.address?.area || '', city: u?.address?.city || 'Nallasopara', pincode: u?.address?.pincode || '' },
});

export default function Profile() {
  const { user, updateUser, logout } = useAuthStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => fromUser(user));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(fromUser(user)), [form, user]);
  const setAddr = (k) => (e) => setForm({ ...form, address: { ...form.address, [k]: k === 'pincode' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value } });

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError('Please enter your name.');
    if (!/^\d{10}$/.test(form.phone)) return setError('Please enter a valid 10-digit mobile number.');
    setError('');
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/profile', { ...form, name: form.name.trim() });
      updateUser(data);
      setForm(fromUser(data));
      toast('Profile saved');
    } catch (err) {
      setError(apiError(err, "Couldn't save your changes."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[70vh] bg-slate-50 pb-28 pt-8 lg:pb-12">
      <div className="container-page max-w-3xl">
        <div className="mb-6 flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 font-display text-xl font-semibold text-brand-800">{initials(user?.name)}</span>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold">{user?.name}</h1>
            <p className="truncate text-slate-500">{user?.email}{user?.createdAt ? ` · Member since ${formatDate(user.createdAt, { day: undefined })}` : ''}</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-6">
          {error && <Alert>{error}</Alert>}

          <section className="card space-y-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><User size={20} className="text-brand-600" /> Personal details</h2>
            <Field label="Full name">{(p) => <input {...p} autoComplete="name" className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}</Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Mobile number">{(p) => <PhoneInput {...p} value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />}</Field>
              <Field label="Email" hint="Email can't be changed">{(p) => <input {...p} disabled className="input-field" value={user?.email || ''} />}</Field>
            </div>
          </section>

          <section className="card space-y-5">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold"><MapPin size={20} className="text-brand-600" /> Pickup address</h2>
              <p className="mt-1 text-sm text-slate-500">We'll pre-fill this every time you book.</p>
            </div>
            <Field label="Flat / house no., building, street">{(p) => <input {...p} autoComplete="address-line1" className="input-field" placeholder="e.g. Flat 302, Sai Krupa Bldg, Station Road" value={form.address.street} onChange={setAddr('street')} />}</Field>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Area / locality" className="sm:col-span-1">{(p) => <input {...p} className="input-field" placeholder="Nallasopara West" value={form.address.area} onChange={setAddr('area')} />}</Field>
              <Field label="City">{(p) => <input {...p} autoComplete="address-level2" className="input-field" value={form.address.city} onChange={setAddr('city')} />}</Field>
              <Field label="Pincode">{(p) => <input {...p} inputMode="numeric" autoComplete="postal-code" className="input-field" placeholder="401203" value={form.address.pincode} onChange={setAddr('pincode')} />}</Field>
            </div>
          </section>

          <div className="sticky bottom-20 z-10 flex flex-col-reverse gap-3 sm:static sm:flex-row sm:justify-between lg:bottom-4">
            <button type="button" onClick={() => { logout(); navigate('/'); }} className="btn-ghost text-red-600 hover:bg-red-50"><LogOut size={18} /> Log out</button>
            <div className="flex gap-3">
              {dirty && <button type="button" onClick={() => setForm(fromUser(user))} className="btn-secondary flex-1 sm:flex-none">Discard</button>}
              <button type="submit" disabled={!dirty || saving} className="btn-primary flex-1 shadow-lift sm:flex-none sm:shadow-sm">
                {saving ? <><Spinner size={18} /> Saving…</> : 'Save changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
