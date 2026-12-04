import WaitlistForm from '../components/WaitlistForm';
import { Reveal, RevealText } from '../components/Reveal';

const perks = [
  ['First access', 'Pickups open to the waitlist before anyone else in your area.'],
  ['A say in where we start', 'Neighbourhoods with the most sign-ups open first.'],
  ['One message, not fifty', 'We contact you once, when we launch near you.'],
];

export default function Waitlist() {
  return (
    <section className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-sky/70 to-transparent" aria-hidden="true" />
      <div className="wrap relative grid gap-12 pb-20 pt-14 md:grid-cols-12 md:gap-x-16 md:gap-y-12 md:pb-28 md:pt-24">
        <div className="md:col-span-5">
          <Reveal immediate>
            <p className="eyebrow">Waitlist</p>
          </Reveal>
          <RevealText as="h1" immediate delay={100} stagger={90} className="mt-6 text-[44px] leading-[1.05] md:text-[60px]">
            Get UrbanWash <em className="text-accent">first</em>.
          </RevealText>
          <Reveal immediate delay={450}>
            <p className="mt-6 max-w-md text-lg text-muted">
              We’re opening in Mumbai area by area. Leave your details and we’ll tell you the day pickups start near you.
            </p>
          </Reveal>
        </div>
        <Reveal immediate delay={250} className="md:col-span-7 md:row-span-2">
          <div className="border border-rule bg-card p-6 shadow-[0_30px_60px_-40px_rgba(21,23,28,0.35)] sm:p-10">
            <WaitlistForm />
          </div>
        </Reveal>
        <ul className="border-t border-rule md:col-span-5">
          {perks.map(([t, d], i) => (
            <Reveal as="li" key={t} immediate delay={550 + i * 100} className="flex gap-4 border-b border-rule py-5">
              <span className="font-mono text-[12px] leading-6 text-accent">0{i + 1}</span>
              <div>
                <p className="font-medium">{t}</p>
                <p className="mt-1 text-[15px] text-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
