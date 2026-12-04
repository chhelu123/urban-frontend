import { Link } from 'react-router-dom';
import Arrow from '../components/Arrow';
import CareIcon from '../components/CareIcon';
import { services } from '../lib/content';

export default function Services() {
  return (
    <>
      <section className="wrap pb-14 pt-14 md:pb-20 md:pt-24">
        <p className="eyebrow">Services</p>
        <h1 className="mt-6 max-w-3xl text-[44px] leading-[1.05] md:text-[68px]">
          From a Monday shirt to a <em className="text-accent">wedding lehenga</em>.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          Every service includes doorstep pickup and delivery. Mix them in one order. We sort it out at our end.
        </p>
      </section>

      <section className="wrap pb-20 md:pb-28">
        {services.map((s, i) => (
          <article
            key={s.slug}
            id={s.slug}
            className="grid scroll-mt-8 gap-6 border-t border-rule py-10 md:grid-cols-12 md:gap-10 md:py-14"
          >
            <div className="flex items-center gap-4 md:col-span-1 md:block">
              <CareIcon name={s.icon} size={44} className="text-accent" />
              <span className="font-mono text-[12px] text-muted md:mt-3 md:block">{String(i + 1).padStart(2, '0')}</span>
            </div>
            <div className="md:col-span-6">
              <h2 className="text-3xl md:text-4xl">{s.name}</h2>
              <p className="mt-3 text-lg">{s.line}</p>
              <p className="mt-3 text-[15px] text-muted">{s.detail}</p>
            </div>
            <div className="md:col-span-5">
              <p className="eyebrow">Good for</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {s.items.map((it) => (
                  <li key={it} className="border border-rule bg-card px-3 py-1.5 text-[14px]">
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
        <div className="border-t border-rule pt-10">
          <p className="max-w-xl text-[15px] text-muted">
            Have something that isn’t listed? If it can be washed, pressed or dry cleaned, we probably handle it. Tell us
            when you join the waitlist.
          </p>
          <Link to="/waitlist" className="btn mt-6">
            Join the waitlist <Arrow />
          </Link>
        </div>
      </section>
    </>
  );
}
