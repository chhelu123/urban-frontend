import { CheckCircle2 } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand-700 p-12 text-white lg:flex lg:flex-col lg:justify-center">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/40 blur-3xl" aria-hidden />
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight text-white">Laundry day, handled.</h2>
          <p className="mt-3 text-lg text-brand-100">Free pickup, a 24-hour turnaround, and you only pay after delivery.</p>
          <ul className="mt-8 space-y-4">
            {['Book a pickup in under a minute', 'Track every order live', 'Rebook your usual order with one tap', 'Pay by cash or UPI after delivery'].map((t) => (
              <li key={t} className="flex items-center gap-3 text-brand-50"><CheckCircle2 size={20} className="shrink-0 text-fresh-100" /> {t}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex items-start justify-center px-4 py-10 sm:items-center sm:py-16">
        <div className="w-full max-w-md animate-fade-up">
          <h1 className="text-3xl font-semibold">{title}</h1>
          {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-slate-600">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
