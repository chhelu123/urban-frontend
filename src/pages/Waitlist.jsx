import WaitlistForm from '../components/WaitlistForm';

const perks = [
  ['First access', 'Pickups open to the waitlist before anyone else in your area.'],
  ['A say in where we start', 'Neighbourhoods with the most sign-ups open first.'],
  ['One message, not fifty', 'We contact you once, when we launch near you.'],
];

export default function Waitlist() {
  return (
    <section className="wrap grid gap-12 pb-20 pt-14 md:grid-cols-12 md:gap-x-16 md:gap-y-12 md:pb-28 md:pt-24">
      <div className="md:col-span-5">
        <p className="eyebrow">Waitlist</p>
        <h1 className="mt-6 text-[44px] leading-[1.05] md:text-[60px]">
          Get UrbanWash <em className="text-accent">first</em>.
        </h1>
        <p className="mt-6 max-w-md text-lg text-muted">
          We’re opening in Mumbai area by area. Leave your details and we’ll tell you the day pickups start near you.
        </p>
      </div>
      <div className="md:col-span-7 md:row-span-2">
        <div className="border border-rule bg-card p-6 sm:p-10">
          <WaitlistForm />
        </div>
      </div>
      <ul className="border-t border-rule md:col-span-5">
        {perks.map(([t, d]) => (
          <li key={t} className="border-b border-rule py-5">
            <p className="font-medium">{t}</p>
            <p className="mt-1 text-[15px] text-muted">{d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
