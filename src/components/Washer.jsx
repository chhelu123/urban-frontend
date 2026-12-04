import { useEffect, useRef, useState } from 'react';

// Front-loading washing machine, drawn in SVG.
// The drum is driven by requestAnimationFrame so its speed can ease between programs.
const INK = '#15171C';

export const PROGRAMS = [
  { id: 'cotton', name: 'Cotton', display: '40° · 1200', speed: 150, water: 0, bubbles: true, shake: 0.6, spread: 1, dial: -60, note: 'Everyday wear. 40°, full rinse, proper spin.' },
  { id: 'delicates', name: 'Delicates', display: '30° · 600', speed: 55, water: -16, bubbles: true, shake: 0.25, spread: 0.92, dial: -20, note: 'Cool water and a slow, gentle turn for silk and wool.' },
  { id: 'dryclean', name: 'Dry clean', display: 'DRY · (P)', speed: 85, water: 80, bubbles: false, shake: 0.35, spread: 1, dial: 20, note: 'No water at all. Suits, sarees and lehengas, piece by piece.' },
  { id: 'spin', name: 'Spin', display: '1400 RPM', speed: 560, water: 80, bubbles: false, shake: 1.5, spread: 1.32, dial: 60, note: 'Full speed. Clothes come out nearly dry.' },
];

const tee = 'M-22 -16 L-9 -22 Q0 -15 9 -22 L22 -16 L30 -4 L20 2 L16 -5 L16 22 L-16 22 L-16 -5 L-20 2 L-30 -4 Z';
const sock = 'M-7 -22 H7 V4 Q7 10 13 12 L19 14 Q24 18 19 22 H-1 Q-9 22 -9 12 Z';
const shorts = 'M-18 -16 H18 L22 18 H5 L0 0 L-5 18 H-22 Z';

const garments = [
  { d: tee, fill: '#FF6B4A', x: 0, y: -50, r: 12 },
  { d: sock, fill: '#FFC83D', x: 48, y: 18, r: 120 },
  { d: shorts, fill: '#3CC79C', x: -46, y: 22, r: -140 },
  { d: tee, fill: '#FFFFFF', x: 8, y: 44, r: 200, s: 0.75 },
  { d: sock, fill: '#1F4FD1', x: -38, y: -28, r: -60, s: 0.8 },
];

const bubbles = [
  { cx: 140, r: 5, delay: '0s' },
  { cx: 205, r: 3.5, delay: '1.1s' },
  { cx: 168, r: 6, delay: '2s' },
  { cx: 228, r: 4, delay: '0.6s' },
  { cx: 120, r: 3, delay: '2.6s' },
  { cx: 190, r: 2.5, delay: '1.6s' },
];

function useTyped(text, active) {
  const [shown, setShown] = useState('');
  useEffect(() => {
    if (!active) {
      setShown('');
      return;
    }
    setShown('');
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, 55);
    return () => clearInterval(id);
  }, [text, active]);
  return shown;
}

export default function Washer({ program = 0, onProgram, on = true, className = '' }) {
  const prog = PROGRAMS[program];
  const [boost, setBoost] = useState(false);
  const drumRef = useRef(null);
  const target = useRef(0);
  const display = useTyped(prog.display, on);

  target.current = on ? prog.speed * (boost ? 2.4 : 1) : 0;

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { angle: 0, speed: 0 };
    let last = performance.now();
    let raf;
    const tick = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const goal = reduce ? 0 : target.current;
      s.speed += (goal - s.speed) * Math.min(1, dt * 1.6);
      s.angle = (s.angle + s.speed * dt) % 360;
      drumRef.current?.setAttribute('transform', `rotate(${s.angle.toFixed(2)} 180 250)`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const next = () => onProgram?.((program + 1) % PROGRAMS.length);
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      next();
    }
  };
  const tapDoor = () => {
    setBoost(true);
    setTimeout(() => setBoost(false), 1600);
  };

  return (
    <svg viewBox="0 0 360 440" className={className} role="img" aria-label={`A washing machine running the ${prog.name} program`}>
      <defs>
        <clipPath id="glass">
          <circle cx="180" cy="250" r="96" />
        </clipPath>
        <radialGradient id="glassTint" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#F2F7FF" />
          <stop offset="1" stopColor={prog.id === 'dryclean' ? '#E4DDF7' : '#BCD4FF'} style={{ transition: 'stop-color 0.8s' }} />
        </radialGradient>
      </defs>

      <g className={on ? 'shake' : ''} style={{ '--shake': `${prog.shake * (boost ? 1.8 : 1)}px` }}>
        {/* feet */}
        <rect x="40" y="410" width="40" height="14" rx="4" fill={INK} />
        <rect x="280" y="410" width="40" height="14" rx="4" fill={INK} />

        {/* body */}
        <rect x="12" y="12" width="336" height="402" rx="30" fill="#FBFAF7" stroke={INK} strokeWidth="2.5" />
        <line x1="12" y1="92" x2="348" y2="92" stroke={INK} strokeWidth="2" />

        {/* detergent drawer */}
        <rect x="36" y="36" width="58" height="32" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <rect x="42" y="44" width="20" height="6" rx="3" fill="#BCD4FF" />

        {/* display */}
        <rect x="112" y="36" width="112" height="32" rx="6" fill={INK} />
        <text x="122" y="57" fill="#7EE2C0" fontSize="13" fontFamily="ui-monospace, Menlo, monospace" letterSpacing="1.2">
          {display}
          {on && display.length < prog.display.length ? '▌' : ''}
        </text>
        <circle cx="244" cy="52" r="4.5" fill={on ? '#3CC79C' : '#C9CCD2'} className={on ? 'led' : ''} stroke={INK} strokeWidth="1.5" />

        {/* program dial */}
        <g role="button" tabIndex={0} aria-label={`Wash program: ${prog.name}. Press to change.`} onClick={next} onKeyDown={onKey} style={{ cursor: 'pointer', outline: 'none' }}>
          <circle cx="306" cy="52" r="26" fill="transparent" />
          <circle cx="306" cy="52" r="18" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          {[-60, -20, 20, 60].map((a, i) => (
            <circle
              key={a}
              cx={306 + 24 * Math.sin((a * Math.PI) / 180)}
              cy={52 - 24 * Math.cos((a * Math.PI) / 180)}
              r="1.8"
              fill={i === program ? '#1F4FD1' : INK}
            />
          ))}
          <g
            style={{
              transform: `rotate(${on ? prog.dial : -110}deg)`,
              transformOrigin: '306px 52px',
              transformBox: 'view-box',
              transition: 'transform 0.7s var(--ease-spring)',
            }}
          >
            <line x1="306" y1="52" x2="306" y2="37" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>

        {/* door */}
        <g
          onPointerEnter={() => setBoost(true)}
          onPointerLeave={() => setBoost(false)}
          onClick={tapDoor}
          style={{ cursor: 'pointer' }}
        >
          <circle cx="180" cy="250" r="132" fill="#EEF1F6" stroke={INK} strokeWidth="2.5" />
          <circle cx="180" cy="250" r="112" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <rect x="302" y="232" width="12" height="36" rx="6" fill={INK} />

          {/* glass + inside */}
          <circle cx="180" cy="250" r="96" fill="url(#glassTint)" />
          <g clipPath="url(#glass)">
            <g ref={drumRef}>
              {garments.map((g, i) => (
                <g
                  key={i}
                  style={{
                    transform: `translate(${180 + g.x * prog.spread}px, ${250 + g.y * prog.spread}px) rotate(${g.r}deg) scale(${g.s || 1})`,
                    transition: 'transform 1.1s var(--ease-out)',
                  }}
                >
                  <path
                    d={g.d}
                    fill={g.fill}
                    stroke={INK}
                    strokeWidth="2"
                    strokeLinejoin="round"
                    className="tumble"
                    style={{ animationDelay: `${i * -0.37}s` }}
                  />
                </g>
              ))}
            </g>
            {/* water */}
            <g style={{ transform: `translateY(${on ? prog.water : 80}px)`, transition: 'transform 1.4s var(--ease-out)' }}>
              <g className="slosh">
                <path
                  d="M60 282 q15 -10 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V400 H60 Z"
                  fill="#1F4FD1"
                  opacity="0.22"
                />
              </g>
            </g>
            <g style={{ opacity: on && prog.bubbles ? 1 : 0, transition: 'opacity 0.8s' }}>
              {bubbles.map((b, i) => (
                <circle
                  key={i}
                  className="bubble"
                  style={{ animationDelay: b.delay }}
                  cx={b.cx}
                  cy="330"
                  r={b.r}
                  fill="#FFFFFF"
                  stroke={INK}
                  strokeWidth="1.2"
                />
              ))}
            </g>
          </g>
          <circle cx="180" cy="250" r="96" fill="none" stroke={INK} strokeWidth="2.5" />
          {/* glare */}
          <path d="M118 210 A72 72 0 0 1 170 172" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
        </g>
      </g>
    </svg>
  );
}
