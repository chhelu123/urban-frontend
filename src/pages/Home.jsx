import { Link } from 'react-router-dom';
import Arrow from '../components/Arrow';
import Washer from '../components/Washer';
import CareIcon from '../components/CareIcon';
import { services, steps, standards } from '../lib/content';

const tilts = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'];
const pegColours = ['bg-coral', 'bg-sun', 'bg-mint', 'bg-accent'];

function HangTag({ s, i }) {
  return (
    <Link
      to={`/services#${s.slug}`}
      className={`group relative block pt-8 transition-transform duration-300 hover:rotate-0 hover:-translate-y-1 ${tilts[i % 4]}`}
    >
      {/* string */}
      <svg className="absolute left-1/2 top-0 z-10 h-[52px] w-6 -translate-x-1/2" viewBox="0 0 24 52" fill="none" aria-hidden="true">
        <path d="M12 0 C3 14 21 28 12 50" stroke="#15171C" strokeWidth="1.2" />
      </svg>
      <div className="[filter:drop-shadow(0_1px_0_#D9D5CB)_drop-shadow(0_14px_18px_rgba(21,23,28,0.10))]">
        <div className="bg-card px-4 pb-5 pt-14 sm:px-6 sm:pb-6 [clip-path:polygon(22%_0,78%_0,100%_14%,100%_100%,0_100%,0_14%)]">
          <span className="absolute left-1/2 top-[16px] h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-ink/60 bg-paper" />
          <div className="flex items-start justify-between">
            <CareIcon name={s.icon} size={34} className="text-ink transition-colors group-hover:text-accent" />
            <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
          </div>
          <h3 className="mt-5 text-[20px] leading-tight sm:mt-6 sm:text-[26px]">{s.name}</h3>
          <p className="mt-2 hidden text-[14px] leading-relaxed text-muted sm:block">{s.line}</p>
          <div className="mt-5 hidden border-t border-dashed border-rule pt-3 text-[12px] sm:block uppercase tracking-[0.12em] text-muted">
            Pickup &amp; delivery included
          </div>
        </div>
      </div>
    </Link>
  );
}

function Marquee() {
  const row = [
    ['wash', 'Wash & fold'],
    ['iron2', 'Steam pressed'],
    ['dryclean', 'Dry cleaned'],
    ['tumble', 'Tumble dried'],
    ['handwash', 'Hand washed'],
    ['bleach', 'Stains treated'],
  ];
  const items = [...row, ...row];
  return (
    <div className="overflow-hidden border-y border-ink bg-ink py-4 text-paper" aria-hidden="true">
      <div className="marquee flex w-max">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {items.map(([icon, label], i) => (
              <span key={i} className="flex items-center gap-3 px-7 font-serif text-xl italic">
                <CareIcon name={icon} size={26} className="text-skydeep" />
                {label}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Clothesline() {
  return (
    <section className="relative overflow-hidden bg-sky">
      <div className="wrap py-20 md:py-28">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-4 max-w-xl text-4xl leading-tight md:text-5xl">Four steps. You only do the first one.</h2>

        <div className="relative mt-16">
          {/* the line */}
          <svg className="absolute -left-8 -right-8 top-0 hidden h-10 w-[calc(100%+4rem)] lg:block" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 4 Q500 44 1000 4" fill="none" stroke="#15171C" strokeWidth="1.5" />
          </svg>
          <ol className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((s, i) => (
              <li key={s.n} className={`relative ${['lg:mt-2', 'lg:mt-7', 'lg:mt-7', 'lg:mt-2'][i]}`}>
                <div className="sway" style={{ animationDelay: `${i * -1.1}s` }}>
                  {/* peg */}
                  <span className={`mx-auto block h-7 w-3 rounded-sm border border-ink ${pegColours[i]}`} />
                  <div className="-mt-2 border border-ink bg-card p-6">
                    <span className="font-serif text-5xl text-accent">{s.n}</span>
                    <h3 className="mt-4 font-sans text-[17px] font-semibold tracking-normal">{s.title}</h3>
                    <p className="mt-2 text-[15px] text-muted">{s.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="wrap grid items-center gap-12 pb-16 pt-12 md:grid-cols-12 md:pb-24 md:pt-20">
          <div className="md:col-span-7">
            <p className="eyebrow inline-flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-mint" /> Laundry &amp; dry cleaning · Mumbai
            </p>
            <h1 className="mt-6 text-[56px] leading-[0.98] sm:text-[76px] md:text-[92px]">
              Laundry,
              <br />
              <em className="text-accent">handled.</em>
            </h1>
            <p className="mt-7 max-w-md text-lg text-muted">
              Drop the bag at your door. We wash, dry clean, press and fold, and bring it back smelling like it should.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link to="/waitlist" className="btn">
                Join the waitlist <Arrow />
              </Link>
              <Link to="/services" className="btn-ghost">
                See what we clean
              </Link>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 border-t border-rule pt-6 text-[13px]">
              <div>
                <dt className="text-muted">Pickup</dt>
                <dd className="mt-1 font-medium">At your door</dd>
              </div>
              <div>
                <dt className="text-muted">Turnaround</dt>
                <dd className="mt-1 font-medium">24–48 hours</dd>
              </div>
              <div>
                <dt className="text-muted">Every order</dt>
                <dd className="mt-1 font-medium">Washed separately</dd>
              </div>
            </dl>
          </div>
          <div className="relative md:col-span-5">
            <div className="absolute left-1/2 top-1/2 aspect-square w-[105%] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky" aria-hidden="true" />
            <div className="absolute left-1/2 top-1/2 aspect-square w-[125%] max-w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-skydeep" aria-hidden="true" />
            <Washer className="relative mx-auto w-full max-w-[360px]" />
          </div>
        </div>
      </section>

      <Marquee />

      {/* Services as hang tags */}
      <section className="wrap py-20 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">What we clean</p>
            <h2 className="mt-4 max-w-xl text-4xl leading-tight md:text-5xl">Everything that goes in a laundry bag.</h2>
          </div>
          <Link to="/services" className="btn-ghost shrink-0">
            All services <Arrow />
          </Link>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4">
          {services.map((s, i) => (
            <HangTag key={s.slug} s={s} i={i} />
          ))}
        </div>
      </section>

      <Clothesline />

      {/* Standards */}
      <section className="wrap grid gap-12 py-20 md:grid-cols-12 md:py-28">
        <div className="md:col-span-4">
          <p className="eyebrow">Our standards</p>
          <h2 className="mt-4 text-4xl leading-tight md:text-5xl">The way we work.</h2>
          <p className="mt-5 max-w-xs text-[15px] text-muted">Like the label inside your shirt: short, specific, and we follow it.</p>
        </div>
        <ul className="md:col-span-8">
          {standards.map((s, i) => (
            <li key={i} className={`grid gap-2 py-6 sm:grid-cols-2 sm:gap-10 ${i ? 'border-t border-rule' : ''}`}>
              <h3 className="text-2xl leading-snug">{s.title}</h3>
              <p className="text-[15px] text-muted sm:pt-1">{s.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-accent text-white">
        <svg className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] opacity-20" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="none" stroke="#fff" strokeWidth="1" />
          <circle cx="50" cy="50" r="36" fill="none" stroke="#fff" strokeWidth="1" />
          <circle cx="50" cy="50" r="26" fill="none" stroke="#fff" strokeWidth="1" />
        </svg>
        <div className="wrap relative flex flex-col gap-10 py-20 md:flex-row md:items-end md:justify-between md:py-24">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-white/70">Opening soon</p>
            <h2 className="mt-4 max-w-xl text-4xl leading-tight md:text-6xl">
              Be first in line when we reach your street.
            </h2>
          </div>
          <Link
            to="/waitlist"
            className="inline-flex shrink-0 items-center gap-2 bg-white px-6 py-4 text-[15px] font-medium text-ink transition-colors hover:bg-sun"
          >
            Join the waitlist <Arrow />
          </Link>
        </div>
      </section>
    </>
  );
}
