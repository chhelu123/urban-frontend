import { Link } from 'react-router-dom';
import Arrow from '../components/Arrow';
import { Reveal, RevealText } from '../components/Reveal';
import { standards } from '../lib/content';

const areas = ['Andheri', 'Bandra', 'Powai', 'Dadar', 'Malad', 'Goregaon', 'Borivali', 'Chembur', 'Kandivali', 'Ghatkopar', 'Juhu', 'Worli', 'Thane', 'Vashi'];

function AreaMarquee() {
  const row = [...areas, ...areas];
  return (
    <div className="marquee-wrap overflow-hidden border-y border-rule py-6" aria-hidden="true">
      <div className="marquee flex w-max [animation-direction:reverse] [animation-duration:60s]">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {row.map((a, i) => (
              <span
                key={i}
                className="px-6 font-serif text-5xl italic text-transparent transition-colors duration-300 [-webkit-text-stroke:1px_#15171C] hover:text-accent hover:[-webkit-text-stroke:1px_#1F4FD1] md:text-7xl"
              >
                {a}?
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function About() {
  return (
    <>
      <section className="wrap pb-16 pt-14 md:pb-24 md:pt-24">
        <Reveal immediate>
          <p className="eyebrow">About us</p>
        </Reveal>
        <RevealText as="h1" immediate delay={100} stagger={55} className="mt-6 max-w-4xl text-[44px] leading-[1.05] md:text-[68px]">
          A laundry service built for how <em className="text-accent">Mumbai</em> actually lives.
        </RevealText>
      </section>

      <section className="wrap grid gap-12 border-t border-rule py-16 md:grid-cols-12 md:py-24">
        <Reveal className="md:col-span-4">
          <p className="eyebrow">Why we started</p>
        </Reveal>
        <div className="space-y-6 text-lg leading-relaxed md:col-span-8">
          <Reveal as="p">
            Long commutes, small flats, no balcony to dry clothes in the monsoon. In Mumbai, laundry is one of those chores
            that quietly takes up a whole weekend.
          </Reveal>
          <Reveal as="p" delay={100} className="text-muted">
            The options were a neighbourhood dhobi with no fixed timing, or an app that treats your clothes like parcels. We
            wanted something in between: the care of someone who knows fabric, with the reliability of a service that turns
            up when it says it will.
          </Reveal>
          <Reveal as="p" delay={200} className="text-muted">
            UrbanWash is that service. We pick up from your door, clean each order separately, and bring it back counted,
            folded and pressed.
          </Reveal>
        </div>
      </section>

      <section className="border-t border-rule bg-card">
        <div className="wrap grid gap-12 py-16 md:grid-cols-12 md:py-24">
          <div className="md:col-span-4">
            <Reveal>
              <p className="eyebrow">What we promise</p>
            </Reveal>
            <RevealText className="mt-4 text-4xl leading-tight">Four promises, kept.</RevealText>
          </div>
          <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 md:col-span-8">
            {standards.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 100} className="group border-t border-ink pt-5">
                <span className="font-mono text-[12px] text-accent">0{i + 1}</span>
                <h2 className="mt-2 text-2xl leading-snug transition-colors duration-300 group-hover:text-accent">{s.title}</h2>
                <p className="mt-2 text-[15px] text-muted">{s.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-rule pt-16 md:pt-24">
        <div className="wrap grid gap-12 md:grid-cols-12">
          <Reveal className="md:col-span-4">
            <p className="eyebrow">Where we’re starting</p>
          </Reveal>
          <div className="md:col-span-8">
            <Reveal as="p" className="text-lg leading-relaxed">
              We’re launching in Mumbai one neighbourhood at a time, so that every pickup is on time and every order gets the
              attention it needs.
            </Reveal>
            <Reveal as="p" delay={100} className="mt-6 text-lg leading-relaxed text-muted">
              The waitlist decides where we go first. The more people who sign up from an area, the sooner we open there.
            </Reveal>
          </div>
        </div>
        <div className="mt-14">
          <AreaMarquee />
        </div>
        <div className="wrap py-14 md:py-20">
          <Reveal className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-serif text-3xl md:text-4xl">Your area next?</p>
            <Link to="/waitlist" className="btn">
              Put your area on the map <Arrow />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
