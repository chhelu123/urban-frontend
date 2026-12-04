import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import { apiError } from '../lib/format';
import { Alert, Field, PasswordInput, PhoneInput, Spinner } from '../components/ui';
import AuthLayout from '../components/AuthLayout';
import { useReturnTo } from './Login';

const validators = {
  name: (v) => (v.trim().length < 2 ? 'Please enter your name.' : ''),
  phone: (v) => (!/^[6-9]\d{9}$/.test(v) ? 'Enter a valid 10-digit mobile number.' : ''),
  email: (v) => (!/^\S+@\S+\.\S+$/.test(v.trim()) ? 'Enter a valid email address.' : ''),
  password: (v) => (v.length < 6 ? 'Use at least 6 characters.' : ''),
};

export default function Register() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuthStore();
  const returnTo = useReturnTo();

  if (isAuthenticated && !loading) return <Navigate to={returnTo || '/dashboard'} replace />;

  const errs = Object.fromEntries(Object.entries(validators).map(([k, fn]) => [k, fn(form[k])]));
  const show = (k) => (touched[k] ? errs[k] : '');
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));
  const upd = (k) => (e) => setForm({ ...form, [k]: e?.target ? e.target.value : e });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, email: true, password: true });
    if (Object.values(errs).some(Boolean)) return;
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name.trim(),
        phone: form.phone,
        email: form.email.trim().toLowerCase(),
        password: form.password,
        address: { city: 'Nallasopara' },
      });
      login(data);
      navigate(returnTo || '/book', { replace: true });
    } catch (err) {
      const msg = apiError(err, 'Could not create your account. Please try again.');
      setError(msg === 'User already exists' ? 'An account with this email or phone already exists. Try logging in instead.' : msg);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes 30 seconds. You'll add your pickup address when you book."
      footer={<>Already have an account? <Link to="/login" state={returnTo ? { from: { pathname: returnTo } } : undefined} className="font-semibold text-brand-700 hover:underline">Log in</Link></>}
    >
      {error && <Alert className="mb-5">{error}</Alert>}
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <Field label="Full name" error={show('name')}>
          {(p) => <input {...p} autoComplete="name" autoFocus className={`input-field ${show('name') ? 'input-error' : ''}`} placeholder="e.g. Priya Sharma" value={form.name} onChange={upd('name')} onBlur={blur('name')} />}
        </Field>
        <Field label="Mobile number" error={show('phone')} hint="Our pickup partner will call this number">
          {(p) => <PhoneInput {...p} className={show('phone') ? 'input-error' : ''} placeholder="98765 43210" value={form.phone} onChange={upd('phone')} onBlur={blur('phone')} />}
        </Field>
        <Field label="Email" error={show('email')}>
          {(p) => <input {...p} type="email" autoComplete="email" inputMode="email" className={`input-field ${show('email') ? 'input-error' : ''}`} placeholder="you@example.com" value={form.email} onChange={upd('email')} onBlur={blur('email')} />}
        </Field>
        <Field label="Create password" error={show('password')} hint="At least 6 characters">
          {(p) => <PasswordInput {...p} autoComplete="new-password" className={show('password') ? 'input-error' : ''} value={form.password} onChange={upd('password')} onBlur={blur('password')} />}
        </Field>
        <button type="submit" disabled={loading} className="btn-primary btn-lg w-full">
          {loading ? <><Spinner size={18} /> Creating account…</> : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
