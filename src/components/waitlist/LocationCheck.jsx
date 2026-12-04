import { MapPin } from 'lucide-react';
import { useWaitlist } from './WaitlistForm';

/*
 * Shows the visitor's area once it is known (found automatically by WaitlistProvider).
 * Shows nothing until then, and nothing if it can't be found.
 */
export default function LocationCheck() {
  const { place } = useWaitlist();
  if (!place) return null;
  const where = place.area || place.city;
  return (
    <div role="status" className="wl-rise flex items-start gap-3 rounded-3xl bg-white/[0.07] p-4 pr-5 ring-1 ring-white/15 backdrop-blur-md">
      <span className="relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0a45ff] text-white">
        <MapPin size={17} aria-hidden />
        <span className="absolute inset-0 animate-ping rounded-full bg-[#0a45ff]/50" aria-hidden />
      </span>
      <p className="text-[15px] leading-snug text-white/70">
        <span className="font-medium text-white">UrbanWash is starting in {where} soon.</span> Join the waitlist and be the first to know.
      </p>
    </div>
  );
}
