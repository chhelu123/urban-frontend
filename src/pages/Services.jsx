import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Arrow from '../components/Arrow';
import CareIcon from '../components/CareIcon';
import { Reveal, RevealText } from '../components/Reveal';
import { services } from '../lib/content';

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-35% 0px -60% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const ids = services.map((s) => s.slug);

export default function Services() {
  const active = useActiveSection(ids);

  return (
    <>
      <section className="wrap pb-14 pt-14 md:pb-20 md:pt-24">
        <Reveal immediate>
          <p className="eyebrow">Services</p>
        </Reveal>
        <RevealText as="h1" immediate delay={100} stagger={60} className="mt-6 max-w-3xl text-[44px] leading-[1.05] md:text-[68px]">
          From a Monday shirt to a <em className="text-accent">wedding lehenga</em>.
        </RevealText>
        <Reveal immediate delay={600}>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Every service includes doorstep pickup and delivery. Mix them in one order. We sort it out at our end.
          </p>
        </Reveal>
      </section>

      <section className="wrap grid gap-10 pb-20 md:pb-28 lg:grid-cols-12">
        {/* sticky index */}
        <nav className="hidden lg:col-span-3 lg:block" aria-label="Services on this page">
          <ul className="sticky top-24 space-y-1 border-l border-rule">
            {services.map((s) => (
              <li key={s.slug}>
                <a
                  href={`#${s.slug}`}
                  className={`-ml-px flex items-center gap-3 border-l-2 py-1.5 pl-4 text-[14px] transition-all duration-300 ${
                    active === s.slug ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  <CareIcon name={s.icon} size={18} className={active === s.slug ? 'text-accent' : ''} />
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-9">
          {services.map((s, i) => (
            <Reveal
              as="article"
              key={s.slug}
              id={s.slug}
              className="group grid scroll-mt-24 gap-6 border-t border-rule py-10 md:grid-cols-12 md:gap-8 md:py-14"
            >
              <div className="flex items-center gap-4 md:col-span-2 md:block">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-rule bg-card transition-all duration-500 group-hover:rotate-[-10deg] group-hover:border-accent group-hover:bg-sky">
                  <CareIcon name={s.icon} size={38} className="text-accent" />
                </span>
                <span className="font-mono text-[12px] text-muted md:mt-4 md:block">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="md:col-span-6">
                <h2 className="text-3xl md:text-4xl">{s.name}</h2>
                <p className="mt-3 text-lg">{s.line}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.detail}</p>
              </div>
              <div className="md:col-span-4">
                <p className="eyebrow">Good for</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {s.items.map((it, k) => (
                    <li
                      key={it}
                      className="border border-rule bg-card px-3 py-1.5 text-[14px] transition-colors duration-300 hover:border-ink"
                      style={{ transitionDelay: `${k * 30}ms` }}
                    >
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
          <Reveal className="border-t border-rule pt-10">
            <p className="max-w-xl text-[15px] text-muted">
              Have something that isn’t listed? If it can be washed, pressed or dry cleaned, we probably handle it. Tell us
              when you join the waitlist.
            </p>
            <Link to="/waitlist" className="btn mt-6">
              Join the waitlist <Arrow />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
