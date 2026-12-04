import { Link } from 'react-router-dom';
import { Wordmark } from './Header';

export default function Footer() {
  return (
    <footer className="border-t border-rule">
      <div className="wrap grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-6">
          <Wordmark />
          <p className="mt-4 max-w-sm text-[15px] text-muted">
            Laundry and garment care with doorstep pickup. Launching in Mumbai.
          </p>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow">Explore</p>
          <ul className="mt-4 space-y-2 text-[15px]">
            <li><Link to="/services" className="hover:text-accent">Services</Link></li>
            <li><Link to="/about" className="hover:text-accent">About us</Link></li>
            <li><Link to="/waitlist" className="hover:text-accent">Join the waitlist</Link></li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow">Area</p>
          <p className="mt-4 text-[15px]">Mumbai, Maharashtra</p>
          <p className="mt-1 text-[15px] text-muted">Neighbourhoods announced to the waitlist first.</p>
        </div>
      </div>
      <div className="wrap flex flex-col gap-2 border-t border-rule py-6 text-[13px] text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} UrbanWash</p>
        <p>Made in Mumbai</p>
      </div>
    </footer>
  );
}
