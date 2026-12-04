import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import LogoMark from './LogoMark';
import Arrow from './Arrow';

export function Wordmark({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={28} className="transition-transform duration-500 group-hover:rotate-[-8deg]" />
      <span className="font-serif text-[22px] leading-none tracking-tight">UrbanWash</span>
    </span>
  );
}

const links = [
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/#faq', label: 'FAQ', hash: true },
];

export function AnnouncementBar() {
  return (
    <div className="bg-ink text-paper">
      <p className="wrap flex items-center justify-center gap-2 py-2 text-center text-[13px]">
        <span className="led inline-block h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" />
        Launching soon in Mumbai.
        <Link to="/waitlist" className="underline underline-offset-4 hover:text-white">
          Get early access
        </Link>
      </p>
    </div>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navClass = ({ isActive }) =>
    `nav-link text-[15px] transition-colors hover:text-ink ${isActive ? 'active text-ink' : 'text-muted'}`;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || open
          ? 'border-rule bg-paper/85 shadow-[0_8px_30px_-18px_rgba(21,23,28,0.25)] backdrop-blur-md'
          : 'border-transparent bg-paper'
      }`}
    >
      <div className={`wrap flex items-center justify-between transition-[height] duration-300 ${scrolled ? 'h-14' : 'h-16'}`}>
        <Link to="/" aria-label="UrbanWash home" className="group">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {links.map((l) =>
            l.hash ? (
              <Link key={l.to} to={l.to} className="nav-link text-[15px] text-muted transition-colors hover:text-ink">
                {l.label}
              </Link>
            ) : (
              <NavLink key={l.to} to={l.to} className={navClass}>
                {l.label}
              </NavLink>
            )
          )}
          <Link to="/waitlist" className={`btn ${scrolled ? 'py-2' : 'py-2.5'}`}>
            Join the waitlist <Arrow />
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
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d={open ? 'M5 5l12 12' : 'M3 7h16'} style={{ transition: 'd 0.3s' }} />
            <path d={open ? 'M17 5L5 17' : 'M3 15h16'} style={{ transition: 'd 0.3s' }} />
          </svg>
        </button>
      </div>

      <div
        id="mobile-nav"
        className={`grid transition-[grid-template-rows] duration-500 md:hidden ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <nav className="overflow-hidden" aria-label="Mobile" inert={open ? undefined : ''}>
          <div className="wrap border-t border-rule pb-6 pt-2">
            {links.map((l, i) => (
              <Link
                key={l.to}
                to={l.to}
                className={`block border-b border-rule py-4 font-serif text-3xl transition-all duration-500 ${
                  open ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
                }`}
                style={{ transitionDelay: open ? `${80 + i * 60}ms` : '0ms' }}
              >
                {l.label}
              </Link>
            ))}
            <Link to="/waitlist" className="btn mt-6 w-full">
              Join the waitlist <Arrow />
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
