import { Link } from 'react-router-dom';
import Arrow from '../components/Arrow';
import { standards } from '../lib/content';

export default function About() {
  return (
    <>
      <section className="wrap pb-16 pt-14 md:pb-24 md:pt-24">
        <p className="eyebrow">About us</p>
        <h1 className="mt-6 max-w-4xl text-[44px] leading-[1.05] md:text-[68px]">
          A laundry service built for how <em className="text-accent">Mumbai</em> actually lives.
        </h1>
      </section>

      <section className="wrap grid gap-12 border-t border-rule py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-4">
          <p className="eyebrow">Why we started</p>
        </div>
        <div className="space-y-6 text-lg leading-relaxed md:col-span-8">
          <p>
            Long commutes, small flats, no balcony to dry clothes in the monsoon. In Mumbai, laundry is one of those
            chores that quietly takes up a whole weekend.
          </p>
          <p className="text-muted">
            The options were a neighbourhood dhobi with no fixed timing, or an app that treats your clothes like parcels.
            We wanted something in between: the care of someone who knows fabric, with the reliability of a service that
            turns up when it says it will.
          </p>
          <p className="text-muted">
            UrbanWash is that service. We pick up from your door, clean each order separately, and bring it back counted,
            folded and pressed.
          </p>
        </div>
      </section>

      <section className="border-t border-rule bg-card">
        <div className="wrap grid gap-12 py-16 md:grid-cols-12 md:py-24">
          <div className="md:col-span-4">
            <p className="eyebrow">What we promise</p>
          </div>
          <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 md:col-span-8">
            {standards.map((s, i) => (
              <li key={i} className="border-t border-ink pt-5">
                <h2 className="text-2xl leading-snug">{s.title}</h2>
                <p className="mt-2 text-[15px] text-muted">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap grid gap-12 border-t border-rule py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-4">
          <p className="eyebrow">Where we’re starting</p>
        </div>
        <div className="md:col-span-8">
          <p className="text-lg leading-relaxed">
            We’re launching in Mumbai one neighbourhood at a time, so that every pickup is on time and every order gets
            the attention it needs.
          </p>
          <p className="mt-6 text-lg leading-relaxed text-muted">
            The waitlist decides where we go first. The more people who sign up from an area, the sooner we open there.
          </p>
          <Link to="/waitlist" className="btn mt-10">
            Put your area on the map <Arrow />
          </Link>
        </div>
      </section>
    </>
  );
}
