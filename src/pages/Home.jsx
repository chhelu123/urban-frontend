import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Arrow from '../components/Arrow';
import Washer, { PROGRAMS } from '../components/Washer';
import CareIcon from '../components/CareIcon';
import FoldingShirt from '../components/FoldingShirt';
import Faq from '../components/Faq';
import { Reveal, RevealText, useInView } from '../components/Reveal';
import { services, steps, standards } from '../lib/content';

const tilts = ['-2deg', '1deg', '-1.2deg', '2deg'];
const pegColours = ['bg-coral', 'bg-sun', 'bg-mint', 'bg-accent'];

/* ---------------- hero ---------------- */

const floaters = [
  { left: '6%', size: 22, dur: 16, delay: -2, drift: 30 },
  { left: '18%', size: 12, dur: 12, delay: -7, drift: -20 },
  { left: '34%', size: 30, dur: 19, delay: -11, drift: 24 },
  { left: '48%', size: 10, dur: 11, delay: -4, drift: -14 },
  { left: '61%', size: 18, dur: 15, delay: -9, drift: 18 },
  { left: '74%', size: 40, dur: 22, delay: -15, drift: -30 },
  { left: '88%', size: 14, dur: 13, delay: -1, drift: 12 },
  { left: '95%', size: 24, dur: 18, delay: -6, drift: -22 },
];

function Bubbles() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {floaters.map((b, i) => (
        <span
          key={i}
          className="float-bubble absolute -bottom-12 rounded-full border border-skydeep bg-white/50"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            '--dur': `${b.dur}s`,
            '--delay': `${b.delay}s`,
            '--drift': `${b.drift}px`,
            boxShadow: 'inset -3px -3px 0 rgba(188,212,255,0.6)',
          }}
        />
      ))}
    </div>
  );
}

function Hero() {
  const [program, setProgram] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 700);
    return () => clearTimeout(t);
  }, []);
  const p = PROGRAMS[program];

  return (
    <section className="relative overflow-hidden">
      <Bubbles />
      <div className="wrap relative grid items-center gap-12 pb-16 pt-10 md:grid-cols-12 md:pb-24 md:pt-16">
        <div className="md:col-span-7">
          <Reveal immediate>
            <p className="eyebrow inline-flex items-center gap-2">
              <span className="led inline-block h-2 w-2 rounded-full bg-mint" /> Laundry &amp; dry cleaning · Mumbai
            </p>
          </Reveal>
          <RevealText as="h1" immediate delay={150} stagger={140} className="mt-6 text-[56px] leading-[0.98] sm:text-[76px] md:text-[92px]">
            Laundry,
            <br />
            <em className="text-accent">handled.</em>
          </RevealText>
          <Reveal immediate delay={500}>
            <p className="mt-7 max-w-md text-lg text-muted">
              Drop the bag at your door. We wash, dry clean, press and fold, and bring it back smelling like it should.
            </p>
          </Reveal>
          <Reveal immediate delay={650} className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Link to="/waitlist" className="btn">
              Join the waitlist <Arrow />
            </Link>
            <Link to="/services" className="btn-ghost">
              See what we clean
            </Link>
          </Reveal>
          <Reveal immediate delay={800}>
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
          </Reveal>
        </div>

        <div className="relative md:col-span-5">
          <Reveal immediate delay={250} className="relative">
            <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[115%] max-w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky" aria-hidden="true" />
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[128%] max-w-[470px] -translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              <div className="h-full w-full animate-[spin_70s_linear_infinite] rounded-full border border-dashed border-skydeep motion-reduce:animate-none" />
            </div>
            <Washer program={program} onProgram={setProgram} on={on} className="relative mx-auto w-full max-w-[340px]" />
          </Reveal>

          <Reveal immediate delay={900} className="relative mt-12">
            <div role="radiogroup" aria-label="Wash program" className="flex flex-wrap justify-center gap-1.5">
              {PROGRAMS.map((pr, i) => (
                <button
                  key={pr.id}
                  type="button"
                  role="radio"
                  aria-checked={i === program}
                  onClick={() => setProgram(i)}
                  className={`rounded-full border px-3.5 py-1.5 text-[13px] transition-all duration-300 active:scale-95 ${
                    i === program ? 'border-ink bg-ink text-paper' : 'border-rule bg-card/80 text-muted hover:border-ink hover:text-ink'
                  }`}
                >
                  {pr.name}
                </button>
              ))}
            </div>
            <p className="mx-auto mt-3 min-h-[40px] max-w-xs text-center text-[13px] leading-snug text-muted" aria-live="polite">
              <span className="font-medium text-ink">{p.name}.</span> {p.note}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------- marquee ---------------- */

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
    <div className="marquee-wrap overflow-hidden border-y border-ink bg-ink py-4 text-paper" aria-hidden="true">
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

/* ---------------- services as hang tags ---------------- */

function HangTag({ s, i }) {
  return (
    <div className="tag-drop" style={{ '--d': `${i * 85}ms`, '--spin': `${i % 2 ? -18 : 16}deg` }}>
      <Link to={`/services#${s.slug}`} className="tag-swing group relative block pt-8" style={{ '--tilt': tilts[i % 4] }}>
        {/* string */}
        <svg className="absolute left-1/2 top-0 z-10 h-[52px] w-6 -translate-x-1/2" viewBox="0 0 24 52" fill="none" aria-hidden="true">
          <path d="M12 0 C3 14 21 28 12 50" stroke="#15171C" strokeWidth="1.2" />
        </svg>
        <div className="[filter:drop-shadow(0_1px_0_#D9D5CB)_drop-shadow(0_14px_18px_rgba(21,23,28,0.10))] transition-[filter] duration-300 group-hover:[filter:drop-shadow(0_1px_0_#15171C)_drop-shadow(0_22px_26px_rgba(21,23,28,0.16))]">
          <div className="bg-card px-4 pb-5 pt-14 transition-colors duration-300 group-hover:bg-white sm:px-6 sm:pb-6 [clip-path:polygon(22%_0,78%_0,100%_14%,100%_100%,0_100%,0_14%)]">
            <span className="absolute left-1/2 top-[16px] h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-ink/60 bg-paper" />
            <div className="flex items-start justify-between">
              <CareIcon
                name={s.icon}
                size={34}
                className="text-ink transition-all duration-500 group-hover:scale-110 group-hover:text-accent"
              />
              <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
            </div>
            <h3 className="mt-5 text-[20px] leading-tight sm:mt-6 sm:text-[26px]">{s.name}</h3>
            <p className="mt-2 hidden text-[14px] leading-relaxed text-muted sm:block">{s.line}</p>
            <div className="mt-5 hidden items-center justify-between border-t border-dashed border-rule pt-3 text-[12px] uppercase tracking-[0.12em] text-muted sm:flex">
              Pickup &amp; delivery included
              <Arrow className="nudge text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

function ServiceTags() {
  const [ref, inView] = useInView({ threshold: 0.1 });
  return (
    <section className="wrap py-20 md:py-28">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Reveal>
            <p className="eyebrow">What we clean</p>
          </Reveal>
          <RevealText className="mt-4 max-w-xl text-4xl leading-tight md:text-5xl">Everything that goes in a laundry bag.</RevealText>
        </div>
        <Reveal delay={200}>
          <Link to="/services" className="btn-ghost shrink-0">
            All services <Arrow />
          </Link>
        </Reveal>
      </div>
      <div ref={ref} className={`mt-12 grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4 ${inView ? 'is-in' : ''}`}>
        {services.map((s, i) => (
          <HangTag key={s.slug} s={s} i={i} />
        ))}
      </div>
    </section>
  );
}

/* ---------------- how it works (scroll-driven) ---------------- */

function HowItWorks() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      el.style.setProperty('--p', p.toFixed(4));
      setActive(Math.min(3, Math.floor(p * 4)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const jump = (i) => {
    const el = ref.current;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + total * ((i + 0.5) / 4);
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const s = steps[active];

  return (
    <section ref={ref} className="relative bg-sky" style={{ height: '340vh' }} aria-label="How it works">
      <div className="sticky top-[57px] flex h-[calc(100svh-57px)] items-center overflow-hidden">
        <div className="wrap w-full">
          <div className="grid items-center gap-4 md:grid-cols-12 md:gap-6">
            <div className="md:col-span-7">
              <p className="eyebrow">How it works</p>
              <h2 className="mt-3 max-w-xl text-[32px] leading-tight md:text-5xl">Four steps. You only do the first one.</h2>
              <p className="mt-5 hidden items-center gap-3 font-mono text-[13px] text-muted md:flex">
                <span className="inline-flex h-7 min-w-[52px] items-center justify-center rounded-full bg-ink px-2 text-paper">
                  {s.n} / 04
                </span>
                <span key={s.status} className="page-in">
                  {s.status}
                </span>
              </p>
            </div>
            <div className="flex flex-col items-center md:col-span-5">
              <FoldingShirt step={active} className="h-[160px] w-[160px] md:h-[230px] md:w-[230px]" />
              <p key={s.status} className="page-in mt-1 font-mono text-[12px] text-muted md:hidden">
                {s.status}
              </p>
            </div>
          </div>

          {/* desktop: the clothesline */}
          <div className="relative mt-4 hidden md:block">
            <svg className="pointer-events-none absolute -left-8 top-0 h-10 w-[calc(100%+4rem)]" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 4 Q500 44 1000 4" fill="none" stroke="#15171C" strokeWidth="1.5" />
              <path
                d="M0 4 Q500 44 1000 4"
                fill="none"
                stroke="#1F4FD1"
                strokeWidth="3"
                pathLength="1"
                strokeDasharray="1 2"
                style={{ strokeDashoffset: 'calc(1 - var(--p, 0))' }}
              />
            </svg>
            <ol className="grid grid-cols-4 gap-5">
              {steps.map((st, i) => (
                <li key={st.n} className={`line-card relative ${['mt-1', 'mt-6', 'mt-6', 'mt-1'][i]}`}>
                  <button type="button" onClick={() => jump(i)} className="block w-full text-left" aria-current={i === active ? 'step' : undefined}>
                    <div className="sway" style={{ animationDelay: `${i * -1.1}s` }}>
                      <span className={`peg relative z-10 mx-auto block h-7 w-3 rounded-sm border border-ink ${i <= active ? pegColours[i] : 'bg-white'}`} />
                      <div
                        className={`-mt-2 border bg-card p-5 transition-all duration-500 ${
                          i === active
                            ? 'border-ink opacity-100 shadow-[0_18px_30px_-22px_rgba(21,23,28,0.5)]'
                            : 'border-ink/25 opacity-55 hover:opacity-90'
                        }`}
                      >
                        <span className={`font-serif text-4xl transition-colors duration-500 ${i <= active ? 'text-accent' : 'text-muted'}`}>{st.n}</span>
                        <h3 className="mt-3 font-sans text-[16px] font-semibold tracking-normal">{st.title}</h3>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{st.text}</p>
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* mobile: one card at a time */}
          <div className="mt-4 md:hidden">
            <div className="grid">
              {steps.map((st, i) => (
                <div
                  key={st.n}
                  aria-hidden={i !== active}
                  className={`border border-ink bg-card p-5 transition-all duration-500 [grid-area:1/1] ${
                    i === active ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-serif text-4xl text-accent">{st.n}</span>
                    <span className={`h-5 w-2.5 rounded-sm border border-ink ${pegColours[i]}`} aria-hidden="true" />
                  </div>
                  <h3 className="mt-2 font-sans text-[16px] font-semibold tracking-normal">{st.title}</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-muted">{st.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-center gap-2">
              {steps.map((st, i) => (
                <button
                  key={st.n}
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={`Step ${i + 1}: ${st.title}`}
                  className={`h-2 rounded-full transition-all duration-500 ${i === active ? 'w-8 bg-ink' : 'w-2 bg-ink/25'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- page ---------------- */

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <ServiceTags />
      <HowItWorks />

      {/* Standards */}
      <section className="wrap grid gap-12 py-20 md:grid-cols-12 md:py-28">
        <div className="md:col-span-4">
          <Reveal>
            <p className="eyebrow">Our standards</p>
          </Reveal>
          <RevealText className="mt-4 text-4xl leading-tight md:text-5xl">The way we work.</RevealText>
          <Reveal delay={200}>
            <p className="mt-5 max-w-xs text-[15px] text-muted">Like the label inside your shirt: short, specific, and we follow it.</p>
          </Reveal>
        </div>
        <ul className="md:col-span-8">
          {standards.map((st, i) => (
            <Reveal
              as="li"
              key={i}
              delay={i * 90}
              className={`grid gap-2 py-6 sm:grid-cols-2 sm:gap-10 ${i ? 'border-t border-rule' : ''}`}
            >
              <h3 className="text-2xl leading-snug">{st.title}</h3>
              <p className="text-[15px] text-muted sm:pt-1">{st.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-t border-rule bg-card">
        <div className="wrap grid gap-12 py-20 md:grid-cols-12 md:py-28">
          <div className="md:col-span-4">
            <Reveal>
              <p className="eyebrow">Questions</p>
            </Reveal>
            <RevealText className="mt-4 text-4xl leading-tight md:text-5xl">Good to know.</RevealText>
            <Reveal delay={200}>
              <p className="mt-5 max-w-xs text-[15px] text-muted">
                The things people ask us most. Anything else, tell us when you join the waitlist.
              </p>
            </Reveal>
          </div>
          <div className="md:col-span-8">
            <Faq />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-accent text-white">
        <div className="pointer-events-none absolute -right-28 -top-28 h-[460px] w-[460px]" aria-hidden="true">
          {[0, 1, 2].map((k) => (
            <span
              key={k}
              className="ripple absolute inset-0 rounded-full border border-white/40"
              style={{ animationDelay: `${k * 1.6}s` }}
            />
          ))}
        </div>
        <div className="wrap relative flex flex-col gap-10 py-20 md:flex-row md:items-end md:justify-between md:py-28">
          <div>
            <Reveal>
              <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-white/70">Opening soon</p>
            </Reveal>
            <RevealText className="mt-4 max-w-xl text-4xl leading-tight md:text-6xl">
              Be first in line when we reach your street.
            </RevealText>
          </div>
          <Reveal delay={300}>
            <Link
              to="/waitlist"
              className="group inline-flex shrink-0 items-center gap-2 bg-white px-6 py-4 text-[15px] font-medium text-ink transition-colors hover:bg-sun"
            >
              Join the waitlist <Arrow className="nudge" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
