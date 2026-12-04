import { Link } from 'react-router-dom';
import { CheckCircle2, Truck, Wallet, Scale } from 'lucide-react';
import usePricing from '../lib/usePricing';
import { CONTACT, PIECE_CATALOG } from '../lib/constants';
import { formatINR } from '../lib/format';
import { SectionHeading } from '../components/ui';
import Faq from '../components/Faq';

export default function Pricing() {
  const services = usePricing();
  return (
    <div>
      <section className="bg-gradient-to-b from-brand-50 to-white pb-6 pt-14 sm:pt-20">
        <div className="container-page max-w-3xl text-center">
          <p className="eyebrow mb-2">Pricing</p>
          <h1 className="text-4xl font-semibold sm:text-5xl">Honest prices. No hidden charges.</h1>
          <p className="mt-4 text-lg text-slate-600">Pickup and delivery are always free within {CONTACT.serviceRadius}, and you pay only after delivery.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-700">
            <span className="inline-flex items-center gap-1.5"><Truck size={16} className="text-fresh-600" /> Free pickup & delivery</span>
            <span className="inline-flex items-center gap-1.5"><Scale size={16} className="text-fresh-600" /> Weighed at your door</span>
            <span className="inline-flex items-center gap-1.5"><Wallet size={16} className="text-fresh-600" /> Cash or UPI after delivery</span>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container-page">
          <h2 className="mb-6 text-center text-2xl font-semibold">By weight</h2>
          <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
            {services.map((s) => (
              <div key={s.id} className={`card relative flex flex-col ${s.popular ? 'border-2 border-brand-600' : ''}`}>
                {s.popular && <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">Most popular</span>}
                <h3 className="text-xl font-semibold">{s.name}</h3>
                <p className="mt-1 text-slate-600">{s.blurb}</p>
                <p className="mt-5"><span className="font-display text-5xl font-semibold text-ink">{formatINR(s.price)}</span><span className="text-slate-500"> per kg</span></p>
                <p className="mt-1 text-sm text-slate-500">5 kg ≈ {formatINR(s.price * 5)} · about 25 clothes</p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {[...s.features, 'Free pickup & delivery', '24-hour turnaround'].map((f) => (
                    <li key={f} className="flex items-start gap-2 text-slate-700"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-fresh-600" /> {f}</li>
                  ))}
                </ul>
                <Link to={`/book?service=${s.id}`} className={`${s.popular ? 'btn-primary' : 'btn-secondary'} btn-lg mt-6 w-full`}>Book {s.name}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="per-piece" className="scroll-mt-20 bg-slate-50 py-14">
        <div className="container-page max-w-4xl">
          <SectionHeading eyebrow="By piece" title="Per-piece price list">For a few items, or anything that needs special care.</SectionHeading>
          <div className="grid gap-5 md:grid-cols-3">
            {PIECE_CATALOG.map((c) => (
              <div key={c.id} className="card p-0">
                <h3 className="border-b border-slate-100 px-5 py-4 text-lg font-semibold">{c.label}</h3>
                <ul className="divide-y divide-slate-100">
                  {c.items.map((i) => (
                    <li key={i.name} className="flex items-center justify-between gap-3 px-5 py-3 text-[15px]">
                      <span className="text-slate-700">{i.name}</span>
                      <span className="whitespace-nowrap font-semibold text-ink">{formatINR(i.price)}{i.unit ? <span className="font-normal text-slate-500">/{i.unit}</span> : ''}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center"><Link to="/book" className="btn-primary btn-lg">Book a pickup</Link></div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 py-14 sm:py-20">
        <div className="container-page max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Common questions" />
          <Faq />
        </div>
      </section>
    </div>
  );
}
