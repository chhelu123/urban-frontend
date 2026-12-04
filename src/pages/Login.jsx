import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import { apiError } from '../lib/format';
import { Alert, Field, PasswordInput, Spinner } from '../components/ui';
import AuthLayout from '../components/AuthLayout';

export const useReturnTo = () => {
  const location = useLocation();
  const [params] = useSearchParams();
  const from = location.state?.from;
  const next = params.get('next');
  if (from) return from.pathname + (from.search || '');
  if (next && next.startsWith('/') && !next.startsWith('//')) return next;
  return null;
};

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { login, isAuthenticated, user } = useAuthStore();
  const returnTo = useReturnTo();

  if (isAuthenticated && !loading) return <Navigate to={returnTo || (user?.role === 'admin' ? '/admin' : '/dashboard')} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { ...form, email: form.email.trim().toLowerCase() });
      login(data);
      navigate(returnTo || (data.role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
    } catch (err) {
      setError(err.response?.status === 401 ? 'That email and password don’t match. Please try again.' : apiError(err, 'Login failed. Please try again.'));
      setLoading(false);
    }
  };

  const toRegister = { pathname: '/register', search: returnTo ? `?next=${encodeURIComponent(returnTo)}` : '' };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle={returnTo?.startsWith('/book') ? 'Log in to book your pickup. Your selections are saved.' : 'Log in to book pickups and track your orders.'}
      footer={<>New to UrbanWash? <Link to={toRegister} className="font-semibold text-brand-700 hover:underline">Create an account</Link></>}
    >
      {params.get('expired') && <Alert tone="info" className="mb-5">Your session expired. Please log in again.</Alert>}
      {error && <Alert className="mb-5">{error}</Alert>}
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <Field label="Email">
          {(p) => <input {...p} type="email" required autoComplete="email" inputMode="email" autoFocus className="input-field" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
        </Field>
        <Field label="Password">
          {(p) => <PasswordInput {...p} required autoComplete="current-password" placeholder="Your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
        </Field>
        <button type="submit" disabled={loading || !form.email || !form.password} className="btn-primary btn-lg w-full">
          {loading ? <><Spinner size={18} /> Logging in…</> : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  );
}
