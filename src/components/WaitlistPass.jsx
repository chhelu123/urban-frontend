import { useMemo } from 'react';
import LogoMark from './LogoMark';

const SHAPES = {
  tee: 'M-6 -5 L-2.5 -6.5 Q0 -4.5 2.5 -6.5 L6 -5 L8 -1.5 L5 0 L4.5 -1.5 V6 H-4.5 V-1.5 L-5 0 L-8 -1.5 Z',
  sock: 'M-2 -6 H2 V1 Q2 3 4 3.5 L5.5 4 Q7 5 5.5 6 H-0.5 Q-2.5 6 -2.5 3.5 Z',
  dot: 'M0 -3.5 A3.5 3.5 0 1 1 0 3.5 A3.5 3.5 0 1 1 0 -3.5 Z',
};
const COLOURS = ['#FF6B4A', '#FFC83D', '#3CC79C', '#1F4FD1', '#FFFFFF'];

function Confetti({ count = 26 }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        shape: Object.keys(SHAPES)[i % 3],
        colour: COLOURS[i % COLOURS.length],
        left: 8 + Math.random() * 84,
        x: (Math.random() - 0.5) * 220,
        r: (Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 420),
        d: Math.random() * 450,
        dur: 1.9 + Math.random() * 1.3,
        size: 1.4 + Math.random() * 1.2,
      })),
    [count]
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0" aria-hidden="true">
      {pieces.map((p, i) => (
        <svg
          key={i}
          className="confetti absolute"
          width={20 * p.size}
          height={20 * p.size}
          viewBox="-10 -10 20 20"
          style={{ left: `${p.left}%`, '--x': `${p.x}px`, '--r': `${p.r}deg`, '--d': `${p.d}ms`, '--dur': `${p.dur}s` }}
        >
          <path d={SHAPES[p.shape]} fill={p.colour} stroke="#15171C" strokeWidth="1.1" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
}

function Barcode({ code }) {
  const bars = [];
  let x = 0;
  for (const ch of code.repeat(3)) {
    const c = ch.charCodeAt(0);
    for (let k = 0; k < 3; k++) {
      const w = ((c >> k) % 3) + 1;
      bars.push(<rect key={bars.length} x={x} y="0" width={w} height="34" fill="#15171C" />);
      x += w + (((c >> (k + 1)) % 2) + 1);
    }
  }
  return (
    <svg viewBox={`0 0 ${x} 34`} preserveAspectRatio="none" className="h-9 w-full" aria-hidden="true">
      {bars}
    </svg>
  );
}

export default function WaitlistPass({ name, email, locality, services, code }) {
  const first = name.split(' ')[0];
  const date = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const rows = [
    ['Name', name],
    ['Area', locality],
    ['Interested in', services.length ? services.join(', ') : 'Everything'],
    ['Joined', date],
  ];

  return (
    <div className="relative" role="status">
      <Confetti />
      <p className="eyebrow inline-flex items-center gap-2">
        <span className="inline-block h-2 w-2 rounded-full bg-mint" /> You’re on the list
      </p>
      <h3 className="mt-3 text-4xl leading-tight md:text-5xl">
        Thank you, <em className="text-accent">{first}</em>.
      </h3>
      <p className="mt-4 max-w-md text-muted">
        We’ll email <span className="text-ink">{email}</span> the day UrbanWash starts in {locality}. Here’s your pass.
      </p>

      {/* the printer slot */}
      <div className="mt-8">
        <div className="relative z-10 h-3 rounded-full bg-ink shadow-[0_2px_0_rgba(0,0,0,0.15)]" />
        <div className="mx-4 -mt-1.5 overflow-hidden pb-6">
          <div className="print bg-white shadow-[0_18px_30px_-20px_rgba(21,23,28,0.45)]">
            <div className="border-x border-rule px-6 pb-5 pt-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <LogoMark size={22} />
                  <span className="font-serif text-lg">UrbanWash</span>
                </span>
                <span className="font-mono text-[11px] tracking-[0.18em] text-muted">WAITLIST PASS</span>
              </div>
              <dl className="mt-5 space-y-2 border-t border-dashed border-rule pt-4 text-[14px]">
                {rows.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6">
                    <dt className="shrink-0 text-muted">{k}</dt>
                    <dd className="text-right">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 border-t border-dashed border-rule pt-4">
                <Barcode code={code} />
                <p className="mt-2 text-center font-mono text-[13px] tracking-[0.3em]">{code}</p>
              </div>
            </div>
            {/* torn edge */}
            <svg viewBox="0 0 320 10" preserveAspectRatio="none" className="block h-2.5 w-full" aria-hidden="true">
              <path
                d={`M0 0 ${Array.from({ length: 32 }, (_, i) => `L${i * 10 + 5} 10 L${i * 10 + 10} 0`).join(' ')} V0 Z`}
                fill="#FFFFFF"
              />
            </svg>
          </div>
        </div>
      </div>
      <p className="text-[13px] text-muted">Keep the code. It’s how we’ll find you on launch day.</p>
    </div>
  );
}
