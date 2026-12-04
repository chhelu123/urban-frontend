import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { CONTACT } from '../lib/constants';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 pb-24 lg:pb-0">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="" className="h-9 w-9 rounded-xl" width="36" height="36" />
            <span className="font-display text-xl font-semibold text-ink">UrbanWash</span>
          </div>
          <p className="mt-3 max-w-xs text-slate-600">Laundry, ironing and shoe care picked up from your door and returned fresh in 24 hours.</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900">Services</h3>
          <ul className="mt-4 space-y-2.5 text-slate-600">
            <li><Link to="/services" className="hover:text-brand-700">Wash & Fold</Link></li>
            <li><Link to="/services" className="hover:text-brand-700">Wash & Iron</Link></li>
            <li><Link to="/pricing#per-piece" className="hover:text-brand-700">Per-piece pricing</Link></li>
            <li><Link to="/pricing#per-piece" className="hover:text-brand-700">Shoe cleaning</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900">Help</h3>
          <ul className="mt-4 space-y-2.5 text-slate-600">
            <li><Link to="/book" className="hover:text-brand-700">Book a pickup</Link></li>
            <li><Link to="/track" className="hover:text-brand-700">Track your order</Link></li>
            <li><Link to="/pricing#faq" className="hover:text-brand-700">FAQs</Link></li>
            <li><Link to="/dashboard" className="hover:text-brand-700">My orders</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900">Contact</h3>
          <ul className="mt-4 space-y-3 text-slate-600">
            <li><a href={CONTACT.phoneHref} className="flex items-center gap-2 hover:text-brand-700"><Phone size={17} /> {CONTACT.phone}</a></li>
            <li><a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-brand-700"><MessageCircle size={17} /> WhatsApp us</a></li>
            <li><a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-brand-700"><Mail size={17} /> {CONTACT.email}</a></li>
            <li className="flex items-center gap-2"><MapPin size={17} /> {CONTACT.area}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200">
        <div className="container-page flex flex-col gap-2 py-5 text-sm text-slate-500 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} UrbanWash. All rights reserved.</p>
          <p>Free pickup within {CONTACT.serviceRadius} · Pay after delivery</p>
        </div>
      </div>
    </footer>
  );
}
