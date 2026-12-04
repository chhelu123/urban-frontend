import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

export function Wordmark({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src="/logo.png" alt="" className="h-7 w-7" width="28" height="28" />
      <span className="font-serif text-[22px] leading-none tracking-tight">UrbanWash</span>
    </span>
  );
}

const links = [
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const navClass = ({ isActive }) =>
    `text-[15px] transition-colors hover:text-ink ${isActive ? 'text-ink' : 'text-muted'}`;

  return (
    <header className="border-b border-rule">
      <div className="bg-ink text-paper">
        <p className="wrap py-2 text-center text-[13px]">
          Launching soon in Mumbai.{' '}
          <Link to="/waitlist" className="underline underline-offset-4 hover:text-white">
            Get early access
          </Link>
        </p>
      </div>
      <div className="wrap flex h-16 items-center justify-between">
        <Link to="/" aria-label="UrbanWash home">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={navClass}>
              {l.label}
            </NavLink>
          ))}
          <Link to="/waitlist" className="btn py-2.5">
            Join the waitlist
          </Link>
        </nav>

        <button
          type="button"
          className="-mr-2 p-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5">
            {open ? <path d="M5 5l12 12M17 5L5 17" /> : <path d="M3 7h16M3 15h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" className="wrap border-t border-rule pb-6 pt-2 md:hidden" aria-label="Mobile">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className="block border-b border-rule py-4 font-serif text-2xl">
              {l.label}
            </NavLink>
          ))}
          <Link to="/waitlist" className="btn mt-6 w-full">
            Join the waitlist
          </Link>
        </nav>
      )}
    </header>
  );
}
