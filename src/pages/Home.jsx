import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BadgeCheck, CalendarClock, CheckCircle2, Clock, Droplets, Minus, PackageCheck, Phone,
  Plus, ShieldCheck, Shirt, Sparkles, Star, Truck, Wallet, MessageCircle,
} from 'lucide-react';
import usePricing from '../lib/usePricing';
import useAuthStore from '../store/authStore';
import { CONTACT } from '../lib/constants';
import { formatINR } from '../lib/format';
import { SectionHeading } from '../components/ui';
import Faq from '../components/Faq';

function Estimator() {
  const services = usePricing();
  const [serviceId, setServiceId] = useState('wash-iron');
  const [kg, setKg] = useState(5);
  const svc = services.find((s) => s.id === serviceId);
  const total = svc.price * kg;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-lift sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Estimate your price</h2>
        <span className="rounded-full bg-fresh-50 px-2.5 py-1 text-xs font-semibold text-fresh-700">No advance payment</span>
      </div>

      <fieldset>
        <legend className="label">Service</legend>
        <div className="grid grid-cols-2 gap-2">
          {services.map((s) => (
            <label
              key={s.id}
              className={`relative cursor-pointer rounded-xl border-2 p-3 transition-colors ${serviceId === s.id ? 'border-brand-600 bg-brand-50' : 'border-slate-200 hover:border-slate-300'}`}
            >
              <input type="radio" name="est-service" value={s.id} checked={serviceId === s.id} onChange={() => setServiceId(s.id)} className="sr-only" />
              <span className="block text-sm font-semibold text-ink">{s.name}</span>
              <span className="text-sm text-slate-600">{formatINR(s.price)}/kg</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <div className="flex items-center justify-between">
          <span className="label mb-0" id="kg-label">Approx. weight</span>
          <span className="text-xs text-slate-500">≈ {kg * 5} clothes</span>
        </div>
        <div className="mt-2 flex items-center gap-3" role="group" aria-labelledby="kg-label">
          <button type="button" onClick={() => setKg((k) => Math.max(1, k - 1))} className="btn-secondary h-12 w-12 shrink-0 p-0" aria-label="Decrease weight"><Minus size={18} /></button>
          <div className="flex-1 text-center">
            <span className="font-display text-3xl font-semibold text-ink">{kg}</span>
            <span className="ml-1 text-slate-500">kg</span>
          </div>
          <button type="button" onClick={() => setKg((k) => Math.min(30, k + 1))} className="btn-secondary h-12 w-12 shrink-0 p-0" aria-label="Increase weight"><Plus size={18} /></button>
        </div>
        <input type="range" min="1" max="30" value={kg} onChange={(e) => setKg(Number(e.target.value))} className="mt-3 w-full cursor-pointer accent-brand-600" aria-label="Weight in kg" />
      </div>

      <div className="mt-5 flex items-end justify-between rounded-2xl bg-slate-50 p-4">
        <div>
          <p className="text-sm text-slate-500">Estimated total</p>
          <p className="font-display text-3xl font-semibold text-ink" aria-live="polite">{formatINR(total)}</p>
        </div>
        <p className="text-right text-xs text-slate-500">Final price after<br />weighing at pickup</p>
      </div>

      <Link to={`/book?service=${serviceId}&kg=${kg}`} className="btn-primary btn-lg mt-4 w-full">
        Book this pickup <ArrowRight size={18} />
      </Link>
      <p className="mt-3 text-center text-xs text-slate-500">Free pickup & delivery · Pay by cash or UPI after delivery</p>
    </div>
  );
}

const steps = [
  { icon: CalendarClock, title: 'Book a slot', desc: 'Choose a service and a 2-hour pickup window. It takes under a minute.' },
  { icon: Truck, title: 'We pick up', desc: 'Our partner collects from your door and weighs your laundry at pickup.' },
  { icon: Droplets, title: 'We clean', desc: 'Machine washed, dried, steam ironed if needed, and sealed in fresh packaging.' },
  { icon: PackageCheck, title: 'Delivered in 24h', desc: 'Fresh clothes at your door. Pay by cash or UPI only after delivery.' },
];

const reasons = [
  { icon: Wallet, title: 'Pay after delivery', desc: 'No advance and no card details. Pay only when you have your clothes back.' },
  { icon: Clock, title: '24-hour turnaround', desc: 'Picked up today, back tomorrow. Track every step online.' },
  { icon: ShieldCheck, title: 'Hygienic process', desc: 'Professional machine wash with quality detergent and softener.' },
  { icon: Sparkles, title: 'Fabric-specific care', desc: 'Delicates, sarees, blazers and shoes each get the right treatment.' },
];

const reviews = [
  { name: 'Priya Sharma', review: 'Best laundry service! Always on time and clothes smell amazing.' },
  { name: 'Rahul Patel', review: 'Professional service and great pricing. Highly recommended!' },
  { name: 'Anjali Desai', review: 'Love the doorstep pickup. Saves so much time every week!' },
];

export default function Home() {
  const services = usePricing();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-brand-100/60 blur-3xl" aria-hidden />
        <div className="container-page relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:py-20">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1.5 text-sm font-medium text-brand-800">
              <span className="h-2 w-2 rounded-full bg-fresh-500" aria-hidden /> Now picking up across {CONTACT.area.split(',')[0]}
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-[3.25rem] text-balance">
              Laundry picked up today.<br />
              <span className="text-brand-600">Back fresh in 24 hours.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              Wash, iron and shoe care with free doorstep pickup and delivery. No advance payment: pay by cash or UPI when your clothes come back.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/book" className="btn-primary btn-lg">Book a free pickup <ArrowRight size={18} /></Link>
              <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-lg">
                <MessageCircle size={18} /> Book on WhatsApp
              </a>
            </div>
            <ul className="mt-8 grid max-w-lg grid-cols-1 gap-3 text-[15px] text-slate-700 sm:grid-cols-2">
              {['Free pickup & delivery', 'Weighed at your doorstep', 'Pay after delivery', 'Live order tracking'].map((t) => (
                <li key={t} className="flex items-center gap-2"><CheckCircle2 size={18} className="shrink-0 text-fresh-600" /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="animate-fade-up [animation-delay:120ms]">
            <Estimator />
          </div>
        </div>
      </section>

      {/* Social proof strip */}
      <section className="border-y border-slate-200 bg-white">
        <div className="container-page grid grid-cols-2 gap-6 py-8 text-center md:grid-cols-4">
          {[
            ['1,000+', 'happy customers'],
            ['24 hr', 'standard turnaround'],
            [`${CONTACT.serviceRadius}`, 'free pickup radius'],
            ['5 ★', 'rated by customers'],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="font-display text-2xl font-semibold text-ink sm:text-3xl">{n}</p>
              <p className="mt-1 text-sm text-slate-500">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading eyebrow="How it works" title="Fresh clothes in four simple steps">
            You book the slot, and we handle the rest.
          </SectionHeading>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="card relative">
                <span className="absolute right-5 top-5 font-display text-4xl font-semibold text-slate-100" aria-hidden>{i + 1}</span>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><s.icon size={24} aria-hidden /></div>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-slate-600">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Services */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading eyebrow="Services & prices" title="Simple pricing, no surprises">
            Pay by weight for everyday laundry, or per piece for special items.
          </SectionHeading>
          <div className="grid gap-5 lg:grid-cols-3">
            {services.map((s) => (
              <div key={s.id} className={`card relative flex flex-col ${s.popular ? 'border-2 border-brand-600' : ''}`}>
                {s.popular && <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">Most popular</span>}
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">{s.id === 'wash-dry' ? <Droplets size={24} /> : <Shirt size={24} />}</div>
                <h3 className="mt-4 text-xl font-semibold">{s.name}</h3>
                <p className="mt-1 text-slate-600">{s.blurb}</p>
                <p className="mt-4"><span className="font-display text-4xl font-semibold text-ink">{formatINR(s.price)}</span><span className="text-slate-500"> /kg</span></p>
                <ul className="mt-4 flex-1 space-y-2.5">
                  {s.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-slate-700"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-fresh-600" /> {f}</li>
                  ))}
                </ul>
                <Link to={`/book?service=${s.id}`} className={`${s.popular ? 'btn-primary' : 'btn-secondary'} mt-6 w-full`}>Book {s.name}</Link>
              </div>
            ))}
            <div className="card flex flex-col">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-fresh-50 text-fresh-700"><Sparkles size={24} /></div>
              <h3 className="mt-4 text-xl font-semibold">Per piece & shoe care</h3>
              <p className="mt-1 text-slate-600">For blazers, sarees, blankets, curtains and sneakers that need special care.</p>
              <p className="mt-4"><span className="text-slate-500">from </span><span className="font-display text-4xl font-semibold text-ink">₹19</span><span className="text-slate-500"> /piece</span></p>
              <ul className="mt-4 flex-1 space-y-2.5 text-slate-700">
                <li className="flex justify-between"><span>Shirt (ironed)</span><span className="font-medium">₹29</span></li>
                <li className="flex justify-between"><span>Saree</span><span className="font-medium">from ₹99</span></li>
                <li className="flex justify-between"><span>Blanket</span><span className="font-medium">from ₹149</span></li>
                <li className="flex justify-between"><span>Shoe cleaning</span><span className="font-medium">from ₹249</span></li>
              </ul>
              <Link to="/pricing#per-piece" className="btn-secondary mt-6 w-full">See full price list</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div>
            <p className="eyebrow mb-2">Why UrbanWash</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">Built around your busy week</h2>
            <p className="mt-4 text-lg text-slate-600">No queues and no waiting at a counter. Your clothes come back clean, fresh and on time.</p>
            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <BadgeCheck size={28} className="shrink-0 text-brand-600" />
              <p className="text-slate-700"><span className="font-semibold text-ink">Every load is weighed at your doorstep</span>, so you only pay for what you send.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {reasons.map((r) => (
              <div key={r.title} className="card">
                <r.icon size={24} className="text-brand-600" aria-hidden />
                <h3 className="mt-3 font-semibold">{r.title}</h3>
                <p className="mt-1 text-slate-600">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading eyebrow="Reviews" title="Loved by families across Nallasopara" />
          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map((t) => (
              <figure key={t.name} className="card flex flex-col">
                <div className="flex gap-0.5" aria-label="5 out of 5 stars">
                  {[...Array(5)].map((_, i) => <Star key={i} size={18} className="fill-amber-400 text-amber-400" aria-hidden />)}
                </div>
                <blockquote className="mt-4 flex-1 text-lg leading-relaxed text-ink">“{t.review}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-800">{t.name[0]}</span>
                  <span className="font-semibold text-ink">{t.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20">
        <div className="container-page max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Questions? We've got answers" />
          <Faq />
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-16 sm:pb-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-brand-700 px-6 py-12 text-center sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-brand-500/40 blur-3xl" aria-hidden />
            <h2 className="relative text-3xl font-semibold text-white sm:text-4xl">Skip laundry day this week</h2>
            <p className="relative mx-auto mt-3 max-w-xl text-lg text-brand-100">Book in under a minute. We'll be at your door at the time you choose.</p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/book" className="btn btn-lg bg-white text-brand-800 hover:bg-brand-50">Book a free pickup</Link>
              <a href={CONTACT.phoneHref} className="btn btn-lg border border-white/40 text-white hover:bg-white/10"><Phone size={18} /> Call {CONTACT.phone}</a>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky mobile CTA for visitors */}
      {!isAuthenticated && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
          <Link to="/book" className="btn-primary btn-lg w-full">Book a free pickup</Link>
        </div>
      )}
    </div>
  );
}
