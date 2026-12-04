import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, Menu, Package, Phone, Plus, Search, Shield, User, X } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { CONTACT } from '../lib/constants';
import { firstName, initials } from '../lib/format';

const publicLinks = [
  { to: '/services', label: 'Services' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/track', label: 'Track order' },
];

export function Logo({ className = '' }) {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className}`} aria-label="UrbanWash home">
      <img src="/logo.png" alt="" className="h-9 w-9 rounded-xl object-contain" width="36" height="36" />
      <span className="font-display text-xl font-semibold tracking-tight text-ink">UrbanWash</span>
    </Link>
  );
}

const linkCls = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-[15px] font-medium transition-colors ${isActive ? 'text-brand-700 bg-brand-50' : 'text-slate-600 hover:text-ink hover:bg-slate-100'}`;

function AccountMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, []);

  const item = 'flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-100';
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl py-1 pl-1 pr-2 hover:bg-slate-100"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">{initials(user?.name) || <User size={18} />}</span>
        <span className="text-[15px] font-medium text-ink">{firstName(user?.name)}</span>
        <ChevronDown size={16} className={`text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-lift animate-slide-in">
          <div className="px-3 pb-2 pt-1">
            <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <div className="my-1 h-px bg-slate-100" />
          <Link role="menuitem" to="/dashboard" className={item}><LayoutDashboard size={18} /> My orders</Link>
          <Link role="menuitem" to="/profile" className={item}><User size={18} /> Profile & address</Link>
          {user?.role === 'admin' && <Link role="menuitem" to="/admin" className={item}><Shield size={18} /> Admin panel</Link>}
          <div className="my-1 h-px bg-slate-100" />
          <button role="menuitem" onClick={onLogout} className={`${item} text-red-600 hover:bg-red-50`}><LogOut size={18} /> Log out</button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const links = isAuthenticated
    ? [{ to: '/dashboard', label: 'My orders' }, ...publicLinks]
    : publicLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkCls}>
              {l.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={linkCls}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {isAuthenticated ? (
            <>
              <Link to="/book" className="btn-primary min-h-[40px] px-4">
                <Plus size={18} /> Book pickup
              </Link>
              <AccountMenu user={user} onLogout={handleLogout} />
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost min-h-[40px] px-4">
                Log in
              </Link>
              <Link to="/book" className="btn-primary min-h-[40px] px-4">
                Book a pickup
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((o) => !o)}
          className="-mr-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-ink hover:bg-slate-100 lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile sheet */}
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-white animate-fade-up lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {isAuthenticated && (
              <div className="mb-3 flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-800">{initials(user?.name)}</span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{user?.name}</p>
                  <p className="truncate text-sm text-slate-500">{user?.email}</p>
                </div>
              </div>
            )}
            {[{ to: '/', label: 'Home' }, ...links, ...(isAuthenticated ? [{ to: '/profile', label: 'Profile & address' }] : []), ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin panel' }] : [])].map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `rounded-xl px-4 py-3.5 text-lg font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-slate-50'}`}>
                {l.label}
              </NavLink>
            ))}
            <div className="mt-4 grid gap-3">
              <Link to="/book" className="btn-primary btn-lg">Book a pickup</Link>
              {isAuthenticated ? (
                <button onClick={handleLogout} className="btn-secondary btn-lg text-red-600"><LogOut size={18} /> Log out</button>
              ) : (
                <Link to="/login" className="btn-secondary btn-lg">Log in</Link>
              )}
              <a href={CONTACT.phoneHref} className="btn-ghost"><Phone size={18} /> Call {CONTACT.phone}</a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

/* App-style bottom navigation for signed-in customers on phones */
export function MobileTabBar() {
  const { isAuthenticated } = useAuthStore();
  const { pathname } = useLocation();
  if (!isAuthenticated || pathname === '/book' || pathname.startsWith('/admin')) return null;
  const tab = ({ isActive }) => `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-brand-700' : 'text-slate-500'}`;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="App">
      <div className="mx-auto flex max-w-md items-end">
        <NavLink to="/dashboard" className={tab}><Package size={22} />Orders</NavLink>
        <NavLink to="/track" className={tab}><Search size={22} />Track</NavLink>
        <Link to="/book" className="flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] font-semibold text-brand-700">
          <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lift"><Plus size={26} /></span>
          Book
        </Link>
        <NavLink to="/pricing" className={tab}><span className="text-lg font-semibold leading-[22px]">₹</span>Prices</NavLink>
        <NavLink to="/profile" className={tab}><User size={22} />Profile</NavLink>
      </div>
    </nav>
  );
}
