import { useWaitlist } from './WaitlistForm';

/* A filled map pin, drawn crisp at any size. */
function PinIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M12 2.25c-4.04 0-7.25 3.13-7.25 7.08 0 5.02 6.08 11.38 6.34 11.65a1.25 1.25 0 0 0 1.82 0c.26-.27 6.34-6.63 6.34-11.65 0-3.95-3.21-7.08-7.25-7.08Zm0 9.83a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5Z"
      />
    </svg>
  );
}

/*
 * Shows the visitor's area once it is known (found automatically by WaitlistProvider).
 * Shows nothing until then, and nothing if it can't be found.
 */
export default function LocationCheck() {
  const { place } = useWaitlist();
  if (!place) return null;
  const where = place.area || place.city;
  return (
    <div role="status" className="wl-rise flex items-center gap-3.5 rounded-lg border border-[#175cd4]/10 bg-white/85 px-4 py-3.5 shadow-[0_8px_24px_-14px_rgba(10,40,120,0.35)] backdrop-blur-md">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#175cd4]/15 bg-[#eaf3ff] text-[#175cd4]">
        <PinIcon width={20} height={20} />
      </span>
      <p className="text-[15px] leading-snug text-[#4b4b52]">
        <span className="font-medium text-[#0a0a0b]">UrbanWash is starting in {where} soon.</span> Join the waitlist and be the first to know.
      </p>
    </div>
  );
}
