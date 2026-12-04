import { useEffect, useState } from 'react';
import {
  ArrowDown, BedDouble, Clock, Footprints, Leaf, Plus, Shirt, ShieldCheck, Sparkles, Truck, Wallet,
} from 'lucide-react';
import SneakerProductHero from '@/components/ui/sneaker-product-hero';
import { CardDeal } from '@/components/ui/card-deal';
import { JoinButton, WaitlistProvider, useWaitlist } from '../components/waitlist/WaitlistForm';
import LocationCheck from '../components/waitlist/LocationCheck';
import FloatingWardrobe from '../components/waitlist/FloatingWardrobe';
import BlobBand from '../components/waitlist/BlobBand';
import { captureAttribution } from '../lib/waitlist';
import { CONTACT } from '../lib/constants';

const AREA = CONTACT.area.split(',')[0]; // "Nallasopara"

/* ---------- Garment showcase data (SneakerProductHero) ---------- */
const g = (name) => `/images/garments/${name}.webp`;
const p = (name) => `/images/photos/${name}.webp`;
const views = (name) => [
  { src: g(name), label: 'Cut-out' },
  { src: p(`${name}-studio`), label: 'Studio shot' },
  { src: g(name), label: 'Fabric close-up', focus: [0.5, 0.45], zoom: 2.2 },
  { src: g(name), label: 'Reverse', mirror: true },
];

const GARMENTS = [
  { name: 'Bomber', swatch: '#b6694b', tint: '#ffb48a', src: g('bomber'), gallery: views('bomber') },
  { name: 'Saree', swatch: '#c0137f', tint: '#ff7ac8', src: g('saree'), gallery: views('saree'), soldOut: ['Wash & fold'] },
  { name: 'Tee', swatch: '#f1f1ee', tint: '#7fb2ff', src: g('tee'), gallery: views('tee') },
  { name: 'Denim', swatch: '#6f93c4', tint: '#8fb4ff', src: g('denim'), gallery: views('denim') },
  { name: 'Blazer', swatch: '#1d1d1f', tint: '#c9b28a', src: g('blazer'), gallery: views('blazer'), soldOut: ['Wash & fold'] },
];

// Starting prices from the UrbanWash price list (src/lib/constants.js).
const SERVICES = [
  { label: 'Wash & fold', price: 99 },
  { label: 'Wash & iron', price: 149 },
  { label: 'Premium care', price: 99 },
];

/* ---------- Process cards (CardDeal) ---------- */
const STEPS = [
  { n: '01', title: 'Book a Pickup', line: 'Pick a 2-hour slot from your phone. Takes under a minute.', img: p('rack') },
  { n: '02', title: 'We Collect', line: 'A partner picks up from your door and weighs it in front of you.', img: p('folded') },
  { n: '03', title: 'Washed With Care', line: 'Fabric-sorted, machine-washed, dried and steam-pressed.', img: p('washer') },
  { n: '04', title: 'Back in 24 Hours', line: 'Folded or on hangers, at your door. Pay after delivery.', img: p('steamer') },
];

const CARDS = STEPS.map((s) => ({
  label: `Step ${s.n}, ${s.title}: ${s.line}`,
  content: (
    <div className="flex h-full w-full bg-[var(--deal-bg,#fff)] text-[var(--deal-ink,#0a0a0b)] [container-type:size]">
      <div className="flex w-[56%] flex-col justify-between p-[6cqw]">
        <span className="text-[3.8cqw] font-medium tabular-nums text-[var(--deal-mute,#6e6e73)]">{s.n}</span>
        <div>
          <span className="block text-[7.6cqw] font-medium leading-[1] tracking-[-0.03em]">{s.title}</span>
          <span className="mt-[2.4cqw] block text-[3.6cqw] leading-[1.3] text-[var(--deal-mute,#6e6e73)]">{s.line}</span>
        </div>
      </div>
      <div className="relative w-[44%] p-[3cqw] pl-0">
        <img src={s.img} alt="" loading="lazy" draggable={false} className="h-full w-full rounded-[2.4cqw] object-cover" />
      </div>
    </div>
  ),
}));

/* ---------- Everything we wash (second CardDeal) ---------- */
// Per-piece prices from PIECE_CATALOG in src/lib/constants.js.
const WARDROBE = [
  { name: 'T-Shirts', note: 'Everyday cotton, washed and folded soft.', price: '₹25 / piece', img: g('tee'), cut: true },
  { name: 'Shirts', note: 'Crisp collars, pressed and on hangers.', price: '₹29 / piece', img: p('shirts') },
  { name: 'Sarees', note: 'Silk and cotton, washed apart, folded by hand.', price: 'from ₹99', img: g('saree'), cut: true },
  { name: 'Jeans', note: 'Inside-out, colour-safe, blues stay blue.', price: '₹59 / piece', img: g('denim'), cut: true },
  { name: 'Blazers', note: 'Steam-pressed, shoulders kept in shape.', price: '₹149 / piece', img: g('blazer'), cut: true },
  { name: 'Jackets', note: 'Bombers and windcheaters, zips protected.', price: 'from ₹99 / kg', img: g('bomber'), cut: true },
  { name: 'Bedsheets', note: 'Any size, washed hot and folded flat.', price: '₹99 / piece', img: p('folded-cotton') },
  { name: 'Everyday Load', note: 'A bag of mixed clothes, priced by weight.', price: '₹99 / kg', img: p('folded') },
];

const wardrobeCards = (phone) =>
  WARDROBE.map((w) => ({
    label: `${w.name}: ${w.note} ${w.price}.`,
    content: phone ? (
      <div className="flex h-full w-full bg-[var(--deal-bg,#fff)] text-[var(--deal-ink,#0a0a0b)] [container-type:size]">
        <div className="flex w-[54%] flex-col justify-between p-[6cqw]">
          <span className="text-[8.4cqw] font-medium leading-none tracking-[-0.035em]">{w.name}</span>
          <span className="text-[3.9cqw] leading-[1.3] text-[var(--deal-mute,#6e6e73)]">{w.note}</span>
          <span className="self-start rounded-full border border-current px-[3cqw] py-[1.4cqw] text-[3.6cqw] leading-none text-[var(--deal-mute,#6e6e73)]">{w.price}</span>
        </div>
        <div className="relative m-[3cqw] ml-0 flex-1 overflow-hidden rounded-[4cqw] bg-[radial-gradient(70%_60%_at_50%_55%,#f5ede3,#e9dece)]">
          <img src={w.img} alt="" loading="lazy" draggable={false} className={w.cut ? 'absolute inset-0 h-full w-full object-contain p-[2cqw]' : 'absolute inset-0 h-full w-full object-cover'} />
        </div>
      </div>
    ) : (
      <div className="flex h-full w-full flex-col bg-[var(--deal-bg,#fff)] text-[var(--deal-ink,#0a0a0b)] [container-type:size]">
        <div className="flex items-start justify-between gap-[3cqw] p-[7cqw] pb-0">
          <span className="text-[10cqw] font-medium leading-none tracking-[-0.035em]">{w.name}</span>
          <span className="mt-[1cqw] shrink-0 rounded-full border border-current px-[3cqw] py-[1.2cqw] text-[4.2cqw] leading-none text-[var(--deal-mute,#6e6e73)]">
            {w.price}
          </span>
        </div>
        <span className="px-[7cqw] pt-[3cqw] text-[5cqw] leading-[1.3] text-[var(--deal-mute,#6e6e73)]">{w.note}</span>
        <div className="relative m-[5cqw] mt-[5cqw] flex-1 overflow-hidden rounded-[6cqw] bg-[radial-gradient(70%_60%_at_50%_55%,#f5ede3,#e9dece)]">
          <img
            src={w.img}
            alt=""
            loading="lazy"
            draggable={false}
            className={w.cut ? 'absolute inset-0 h-full w-full object-contain p-[4cqw] drop-shadow-[0_3cqw_4cqw_rgba(10,20,60,0.25)]' : 'absolute inset-0 h-full w-full object-cover'}
          />
        </div>
      </div>
    ),
  }));

/** True on phone-width screens (the card decks switch to one column there). */
function usePhone() {
  const q = '(max-width: 639px)';
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const on = () => setPhone(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return phone;
}

const CARE = [
  { icon: Shirt, title: 'Everyday wear', desc: 'Tees, shirts, trousers and kids’ clothes, washed and folded.' },
  { icon: Sparkles, title: 'Sarees & ethnic', desc: 'Silk, cotton and embroidered pieces get gentle, separate care.' },
  { icon: ShieldCheck, title: 'Blazers & formals', desc: 'Pressed sharp and returned on hangers, never crushed.' },
  { icon: Leaf, title: 'Jackets & denim', desc: 'Colour-safe washes so blues stay blue and jackets keep their shape.' },
  { icon: BedDouble, title: 'Bedsheets & blankets', desc: 'Heavy household loads that don’t fit a home machine.' },
  { icon: Footprints, title: 'Shoe cleaning', desc: 'Sneakers deep-cleaned and whitened by hand.' },
];

const PROMISES = [
  { icon: Truck, text: 'Free doorstep pickup & delivery' },
  { icon: Clock, text: '24-hour turnaround' },
  { icon: Wallet, text: 'Pay after delivery, cash or UPI' },
];

const FAQS = [
  { q: 'When does UrbanWash launch?', a: `We're starting in your area very soon. Everyone on the waitlist hears before the public does.` },
  { q: 'Does joining cost anything?', a: 'No. Joining is free and you don’t commit to anything. It just tells us where to start.' },
  { q: 'What will you send me?', a: 'One email when pickups open in your area, with how to book. No newsletters, no spam.' },
  { q: 'How will pricing work?', a: 'Everyday laundry is charged by weight (from ₹99/kg), special items per piece. You pay only after delivery.' },
];

/* The demo's night band: deep navy with an electric-blue bloom rising from below. */
function NightBand({ className = '', fade = false }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <div className="absolute inset-0 bg-[#0a1730]" />
      <div className="absolute inset-x-[-20%] bottom-0 h-[115%] bg-[radial-gradient(55%_62%_at_50%_100%,#e3eeff_0%,#6fa8ff_16%,#2f86ff_32%,#175cd4_46%,#12479f_64%,#0b2350_82%,transparent_96%)] opacity-90" />
      <div className="absolute inset-0 bg-[radial-gradient(40%_50%_at_80%_10%,rgba(23,92,212,0.25),transparent_70%)]" />
      {fade && <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#f5eee5]" />}
    </div>
  );
}

function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="container-page flex h-16 items-center justify-between sm:h-20">
        <a href="#top" className="flex items-center gap-2.5" aria-label="UrbanWash home">
          <img src="/logo.png" alt="" className="h-9 w-9 rounded-xl object-contain" width="36" height="36" />
          <span className="text-xl font-medium tracking-[-0.03em] text-[#0a0a0b]">UrbanWash</span>
        </a>
        <JoinButton source="header" tone="header" surface="light" className="hidden min-h-[42px] px-5 sm:inline-flex" />
      </div>
    </header>
  );
}

function Hero() {
  const { place, joined } = useWaitlist();
  const where = place?.area || place?.city;
  return (
    <section id="top" className="relative overflow-hidden pt-20 text-[#0a0a0b] sm:pt-24">
      <BlobBand />
      <div className="container-page relative grid items-center gap-6 pb-24 pt-6 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pb-32">
        <div>
          <h1 className="wl-rise text-[clamp(2.6rem,6.4vw,4.75rem)] leading-[1.02] text-balance">
            <span className="block">Fresh Laundry,</span>
            <span className="block text-[#2f86ff]">
              {where ? <>Coming Soon to {where}.</> : <>Coming Soon to Your Door.</>}
            </span>
          </h1>
          <p className="wl-rise mt-6 max-w-xl text-lg leading-relaxed text-[#4b4b52] [animation-delay:120ms]">
            Shirts, tees, sarees, jackets and bedsheets, picked up from your door, washed, pressed and back in 24 hours.
          </p>
          <div className="wl-rise mt-7 max-w-xl [animation-delay:200ms]">
            <LocationCheck />
          </div>
          <div id="join" className="wl-rise mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 [animation-delay:280ms]">
            <JoinButton source="hero" surface="light" className="min-h-[54px] px-8 text-base" />
            {!joined && <span className="text-sm text-[#6e6e73]">Takes 10 seconds. Free.</span>}
          </div>
          <ul className="wl-rise mt-7 flex flex-col gap-3 text-[15px] text-[#3a3a40] sm:flex-row sm:flex-wrap sm:gap-x-6 [animation-delay:360ms]">
            {PROMISES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon size={17} className="shrink-0 text-[#175cd4]" aria-hidden /> {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="wl-rise -mb-[12%] [animation-delay:150ms] lg:mb-0">
          <FloatingWardrobe />
        </div>
      </div>
      <a href="#wardrobe" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-sm text-[#3a3a40]/70 hover:text-[#0a0a0b] lg:inline-flex">
        See What We Care For <ArrowDown size={16} className="animate-bounce" aria-hidden />
      </a>
    </section>
  );
}

function Showcase() {
  const { addInterest, openWaitlist } = useWaitlist();
  return (
    <div id="wardrobe" className="scroll-mt-4">
      <SneakerProductHero
        variants={GARMENTS}
        defaultVariant={0}
        eyebrow="Every Fabric, Its Own Care"
        title="From Everyday Tees to Silk Sarees."
        description="Pick a garment and a service. Tap “I want this” and we’ll note it with your signup, so we know what to get right first."
        sizes={SERVICES}
        price={99}
        currency="₹"
        showRating={false}
        imageAspect="4/5"
        imageWidth="52%"
        likeColor="#175cd4"
        toast="Added to your interests"
        labels={{
          size: 'SERVICE',
          price: 'STARTS AT',
          colour: 'GARMENT',
          cta: 'I WANT THIS',
          ctaDone: 'NOTED',
          soldOut: 'NOT OFFERED',
          inStock: 'Available at launch · 24-hour turnaround',
          outOfStock: 'Needs premium care for this fabric',
          like: 'Save this garment',
          liked: 'Saved',
          unliked: 'Removed',
          holdHint: 'Hold to inspect the fabric',
          tapHint: 'Tap for photos',
        }}
        onAddToCart={({ variant, size }) => {
          addInterest(`${variant.name} · ${size}`);
          setTimeout(() => openWaitlist('showcase'), 900);
        }}
        height="min(100svh, 920px)"
        style={{ fontFamily: "'Host Grotesk', system-ui, sans-serif" }}
      />
    </div>
  );
}

function Process() {
  return (
    <section aria-labelledby="how-title" className="bg-[#0a1730]">
      <CardDeal cards={CARDS} tint="#175cd4" tintInk="#ffffff" curl={100} length={3.4}>
        <div className="absolute inset-0 bg-[#0a1730]" />
        <div
          className="absolute inset-x-[-20%] bottom-0 h-[110svh]"
          style={{ opacity: 'calc(0.45 + var(--form) * 0.55)', translate: '0 calc((1 - var(--form)) * 12svh)' }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(55%_62%_at_50%_100%,#e3eeff_0%,#6fa8ff_16%,#2f86ff_32%,#175cd4_46%,#12479f_64%,#0b2350_82%,transparent_96%)]" />
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[24svh] bg-[linear-gradient(180deg,rgba(245,238,229,0)_0%,rgba(245,238,229,0.1)_25%,rgba(245,238,229,0.4)_55%,rgba(245,238,229,0.85)_82%,#f5eee5_100%)]"
          style={{ opacity: 'clamp(0, (var(--form) - 0.6) * 2.5, 1)' }}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 pb-[6svh] text-center">
          <h2
            id="how-title"
            className="text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] text-white text-balance"
            style={{
              opacity: 'clamp(0, 1 - (var(--p) - 0.01) * 11, 1)',
              translate: '0 calc(clamp(0, var(--p) - 0.01, 0.1) * -60svh)',
              filter: 'blur(calc(clamp(0, var(--p) - 0.01, 0.1) * 60px))',
            }}
          >
            <span className="block">Four Steps. No Laundry Day.</span>
            <span className="block text-white/55">Scroll to See How It Works.</span>
          </h2>
        </div>
      </CardDeal>
    </section>
  );
}

function AfterDeal() {
  return (
    <section className="flex min-h-[40svh] items-center justify-center px-5 text-center">
      <p className="text-[clamp(2rem,4vw,2.75rem)] font-medium leading-[1.09] tracking-[-0.025em] text-balance">
        Booked in a Minute. <span className="text-[#6e6e73]">Back in a Day.</span>
      </p>
    </section>
  );
}

function WashDeal() {
  const phone = usePhone();
  return (
    <section aria-labelledby="wash-title">
      <CardDeal key={phone ? 'phone' : 'wide'} cards={wardrobeCards(phone)} columns={4} aspect={phone ? 0.56 : 1.32} radius={22} tint="#175cd4" tintInk="#ffffff" curl={90} length={3.8} headroom={0.14} footroom={0.08}>
        <div className="absolute inset-0 bg-[#f5eee5]" />
        <div
          className="absolute inset-x-[-20%] bottom-0 h-[90svh]"
          style={{ opacity: 'calc(var(--form) * 0.55)', translate: '0 calc((1 - var(--form)) * 20svh)' }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(55%_60%_at_50%_100%,#e2cfb8_0%,#ede2d4_40%,transparent_80%)]" />
        </div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 pb-[6svh] text-center">
          <h2
            id="wash-title"
            className="text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] text-balance"
            style={{
              opacity: 'clamp(0, 1 - (var(--p) - 0.01) * 11, 1)',
              translate: '0 calc(clamp(0, var(--p) - 0.01, 0.1) * -60svh)',
              filter: 'blur(calc(clamp(0, var(--p) - 0.01, 0.1) * 60px))',
            }}
          >
            <span className="block">Everything We Wash.</span>
            <span className="block text-[#6e6e73]">Scroll Through the Wardrobe.</span>
          </h2>
        </div>
      </CardDeal>
    </section>
  );
}

function CareGrid() {
  return (
    <section className="py-16 sm:py-24">
      <div className="container-page">
        <h2 className="mx-auto mb-10 max-w-3xl text-center text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.05] text-balance">
          One Pickup for the Whole Wardrobe. <span className="text-[#6e6e73]">Every Fabric, Handled Right.</span>
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CARE.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="group rounded-3xl bg-[#ebe1d4] p-6 transition-colors hover:bg-[#e3d6c6] sm:p-7">
              <Icon size={26} className="text-[#175cd4] transition-transform group-hover:-translate-y-0.5" aria-hidden />
              <h3 className="mt-6 text-xl">{title}</h3>
              <p className="mt-1.5 leading-relaxed text-[#6e6e73]">{desc}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="pb-16 sm:pb-24">
      <div className="container-page max-w-3xl">
        <h2 className="mb-8 text-center text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.05]">
          Good to Know. <span className="text-[#6e6e73]">Before You Join.</span>
        </h2>
        <div className="divide-y divide-[#d9cbb9] border-y border-[#d9cbb9]">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium tracking-[-0.015em] [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus size={20} className="shrink-0 text-[#175cd4] transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <p className="mt-2 max-w-2xl leading-relaxed text-[#6e6e73]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  const { place } = useWaitlist();
  const where = place?.area || place?.city;
  return (
    <section className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="relative overflow-hidden rounded-[2rem] px-6 py-16 text-white sm:px-12 sm:py-24">
        <NightBand />
        <img
          src="/images/garments/denim.webp"
          alt=""
          aria-hidden
          className="pointer-events-none absolute -bottom-8 right-0 hidden w-64 rotate-12 drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)] md:block lg:right-10 lg:w-80"
        />
        <div className="relative mx-auto max-w-xl text-center md:mx-0 md:text-left">
          <h2 className="text-[clamp(2.2rem,5vw,3.75rem)] leading-[1.02] text-balance">
            <span className="block">Skip Laundry Day.</span>
            <span className="block text-white/55">{where ? `We're Coming to ${where}.` : 'We’re Coming to You.'}</span>
          </h2>
          <p className="mt-4 text-lg text-white/65">Join the list and we'll tell you the moment pickups open on your street.</p>
          <JoinButton source="footer-cta" className="mt-8 min-h-[54px] px-8 text-base" />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="py-8 pb-28 sm:pb-8">
      <div className="container-page flex flex-col items-center justify-between gap-3 text-sm text-[#6e6e73] sm:flex-row">
        <p>© {new Date().getFullYear()} UrbanWash · {CONTACT.area}</p>
        <p>
          Questions? <a className="text-[#0a0a0b] hover:text-[#175cd4]" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </p>
      </div>
    </footer>
  );
}

function MobileJoinBar() {
  const { joined } = useWaitlist();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = document.getElementById('join');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  if (joined) return null;
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 transition-[transform,opacity] duration-300 ${show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0'}`}
      aria-hidden={!show || undefined}
    >
    <div className=" bg-gradient-to-t from-[#f5eee5] via-[#f5eee5]/90 to-[#f5eee5]/0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
      <JoinButton source="mobile-bar" surface="light" className="w-full" />
    </div>
    </div>
  );
}

export default function Waitlist() {
  useEffect(() => {
    captureAttribution();
  }, []);

  return (
    <WaitlistProvider>
      <div className="wl">
      <Header />
      <main id="main">
        <Hero />
        <Showcase />
        <Process />
        <AfterDeal />
        <WashDeal />
        <CareGrid />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <MobileJoinBar />
      </div>
    </WaitlistProvider>
  );
}
