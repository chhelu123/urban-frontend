const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const formatINR = (n) => inr.format(Math.round(Number(n) || 0));

export const formatDate = (d, opts = {}) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...opts }) : '—';

export const formatDateTime = (d) =>
  d
    ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
    : '—';

export const formatHour = (h) => {
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr} ${suffix}`;
};

export const firstName = (name = '') => name.trim().split(/\s+/)[0] || '';

export const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

// Turn an axios error into one human sentence, including express-validator arrays.
export const apiError = (err, fallback = 'Something went wrong. Please try again.') => {
  const data = err?.response?.data;
  if (data?.errors?.length) {
    const fields = { email: 'Please enter a valid email address.', phone: 'Please enter a valid 10-digit mobile number.', password: 'Password must be at least 6 characters.' };
    return data.errors.map((e) => fields[e.path || e.param] || e.msg).join(' ');
  }
  if (data?.message) return data.message;
  if (err?.code === 'ERR_NETWORK') return "Can't reach the server. Check your internet connection and try again.";
  return fallback;
};
