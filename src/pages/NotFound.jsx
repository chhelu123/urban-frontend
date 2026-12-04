import { Link } from 'react-router-dom';
import { Shirt } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <Shirt size={32} />
      </div>
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-3xl font-semibold">This page went missing in the wash</h1>
      <p className="mt-3 max-w-md text-slate-600">The link may be old or mistyped. Let's get you back on track.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/" className="btn-primary">Go to home</Link>
        <Link to="/track" className="btn-secondary">Track an order</Link>
      </div>
    </div>
  );
}
