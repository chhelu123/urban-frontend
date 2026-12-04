import { ChevronDown } from 'lucide-react';
import { CONTACT } from '../lib/constants';

export const FAQS = [
  { q: 'How does pickup and delivery work?', a: `Book a slot online, and our partner comes to your door to collect the laundry. We clean it and deliver it back, usually within 24 hours. Pickup and delivery are free within ${CONTACT.serviceRadius}.` },
  { q: 'Do I have to pay in advance?', a: 'No. You pay only after your clothes are delivered, by cash or any UPI app.' },
  { q: "I don't know the exact weight. What should I enter?", a: 'A rough guess is fine. A typical week of clothes for one person is about 4–5 kg. We weigh everything at your doorstep at pickup, and you pay for the actual weight.' },
  { q: 'Per kg or per piece: which should I choose?', a: 'Per kg is best value for everyday clothes in bulk. Per piece is better for a few items, or things that need special care like blazers, sarees, blankets and shoes.' },
  { q: 'Can I track my order?', a: 'Yes. You get an order number when you book. Use it on the Track Order page, or see live status anytime under My Orders.' },
  { q: 'What if something goes wrong?', a: `Call or WhatsApp us at ${CONTACT.phone} and we'll make it right.` },
];

export default function Faq({ items = FAQS }) {
  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {items.map((f) => (
        <details key={f.q} className="group px-5 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-ink">
            {f.q}
            <ChevronDown size={20} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <p className="-mt-1 pb-5 leading-relaxed text-slate-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
