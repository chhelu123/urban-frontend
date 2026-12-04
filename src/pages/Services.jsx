import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Droplets, Footprints, Home as HomeIcon, Shirt } from 'lucide-react';
import usePricing from '../lib/usePricing';
import { PIECE_CATALOG } from '../lib/constants';
import { formatINR } from '../lib/format';
import { SectionHeading } from '../components/ui';

const pieceIcons = { clothing: Shirt, household: HomeIcon, shoes: Footprints };
const pieceBlurb = {
  clothing: 'Formal wear, sarees, kurtas and denim, individually cleaned and pressed.',
  household: 'Bedsheets, blankets, quilts and curtains, deep-cleaned and fresh.',
  shoes: 'Sneakers and everyday shoes, cleaned, deodorised and restored.',
};

export default function Services() {
  const services = usePricing();
  return (
    <div>
      <section className="bg-gradient-to-b from-brand-50 to-white py-14 sm:py-20">
        <div className="container-page max-w-3xl text-center">
          <p className="eyebrow mb-2">Our services</p>
          <h1 className="text-4xl font-semibold sm:text-5xl">Care for everything you wear and use</h1>
          <p className="mt-4 text-lg text-slate-600">From everyday clothes to blankets and sneakers. Everything is picked up free and back within 24 hours.</p>
          <Link to="/book" className="btn-primary btn-lg mt-8">Book a pickup <ArrowRight size={18} /></Link>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="container-page">
          <SectionHeading eyebrow="By weight" title="Everyday laundry">Best value for regular clothes. A rough weight is enough: we weigh at pickup.</SectionHeading>
          <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
            {services.map((s) => (
              <div key={s.id} className={`card flex flex-col ${s.popular ? 'border-2 border-brand-600' : ''}`}>
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">{s.id === 'wash-dry' ? <Droplets size={24} /> : <Shirt size={24} />}</div>
                  <p className="text-right"><span className="font-display text-3xl font-semibold text-ink">{formatINR(s.price)}</span><span className="text-slate-500">/kg</span></p>
                </div>
                <h2 className="mt-4 text-2xl font-semibold">{s.name}</h2>
                <p className="mt-1 text-slate-600">{s.blurb}</p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {[...s.features, 'Free pickup & delivery', '24-hour turnaround'].map((f) => (
                    <li key={f} className="flex items-start gap-2 text-slate-700"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-fresh-600" /> {f}</li>
                  ))}
                </ul>
                <Link to={`/book?service=${s.id}`} className={`${s.popular ? 'btn-primary' : 'btn-secondary'} mt-6 w-full`}>Book {s.name}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-14 sm:py-16">
        <div className="container-page">
          <SectionHeading eyebrow="By piece" title="Special care items">Priced per item, for things that need individual attention.</SectionHeading>
          <div className="grid gap-5 md:grid-cols-3">
            {PIECE_CATALOG.map((c) => {
              const Icon = pieceIcons[c.id];
              const min = Math.min(...c.items.map((i) => i.price));
              return (
                <div key={c.id} className="card flex flex-col">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-fresh-50 text-fresh-700"><Icon size={24} /></div>
                  <h3 className="mt-4 text-xl font-semibold">{c.label}</h3>
                  <p className="mt-1 flex-1 text-slate-600">{pieceBlurb[c.id]}</p>
                  <p className="mt-4 text-slate-500">from <span className="font-display text-2xl font-semibold text-ink">{formatINR(min)}</span></p>
                  <Link to="/pricing#per-piece" className="mt-4 inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline">See prices <ArrowRight size={16} /></Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="container-page">
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-brand-700 p-8 text-center sm:p-12 md:flex-row md:text-left">
            <div>
              <h2 className="text-2xl font-semibold text-white sm:text-3xl">Not sure which service you need?</h2>
              <p className="mt-2 text-brand-100">Just book a pickup and add a note. We'll recommend the right care.</p>
            </div>
            <Link to="/book" className="btn btn-lg shrink-0 bg-white text-brand-800 hover:bg-brand-50">Book a pickup</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
