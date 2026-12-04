import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const authData = localStorage.getItem('auth-storage');
  if (authData) {
    try {
      const { token } = JSON.parse(authData);
      if (token) config.headers.Authorization = `Bearer ${token}`;
    } catch {
      localStorage.removeItem('auth-storage');
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/login') || error.config?.url?.startsWith('/auth/register');
    // A 401 on login just means wrong credentials: let the form show it.
    // Anywhere else it means the session expired, so sign out and come back after login.
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem('auth-storage');
      const back = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `/login?expired=1&next=${back}`;
    }
    return Promise.reject(error);
  }
);

export default api;
