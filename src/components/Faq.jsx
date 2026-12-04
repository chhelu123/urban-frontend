import { useId, useState } from 'react';
import { faqs } from '../lib/content';
import { Reveal } from './Reveal';

function Item({ q, a, open, onToggle, delay }) {
  const id = useId();
  return (
    <Reveal as="li" delay={delay} className={`border-b border-rule ${open ? 'acc-open' : ''}`}>
      <h3 className="font-sans text-base tracking-normal">
        <button
          type="button"
          className="group flex w-full items-center justify-between gap-6 py-5 text-left md:py-6"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
        >
          <span className="font-serif text-[22px] leading-snug transition-colors group-hover:text-accent md:text-2xl">{q}</span>
          <span className="acc-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rule transition-colors group-hover:border-ink">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
        </button>
      </h3>
      <div className="acc-body" id={id} role="region">
        <div>
          <p className="max-w-2xl pb-6 text-[16px] leading-relaxed text-muted">{a}</p>
        </div>
      </div>
    </Reveal>
  );
}

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <ul className="border-t border-rule">
      {faqs.map((f, i) => (
        <Item key={f.q} {...f} delay={i * 60} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
      ))}
    </ul>
  );
}
