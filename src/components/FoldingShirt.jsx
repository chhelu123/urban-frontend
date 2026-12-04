import { useEffect, useState } from 'react';

// A T-shirt that tells the four steps: dirty → tagged → washed → folds itself.
// step: 0..3
const INK = '#15171C';
const DIRTY = '#C9A99B';
const CLEAN = '#FF6B4A';

const stains = [
  { cx: 110, cy: 108, rx: 8, ry: 6 },
  { cx: 136, cy: 150, rx: 5.5, ry: 4.5 },
  { cx: 74, cy: 140, rx: 4.5, ry: 3.5 },
  { cx: 162, cy: 96, rx: 3.5, ry: 3 },
];

const sparkles = [
  { x: 40, y: 50, s: 1, d: '0s' },
  { x: 204, y: 120, s: 0.8, d: '0.4s' },
  { x: 52, y: 186, s: 0.7, d: '0.8s' },
  { x: 196, y: 44, s: 0.6, d: '1.1s' },
];

function Sparkle({ x, y, s, d, show }) {
  return (
    <g style={{ transform: `translate(${x}px, ${y}px) scale(${show ? s : 0})`, transition: 'transform 0.6s var(--ease-spring)' }}>
      <path
        d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10 Z"
        fill="#FFC83D"
        stroke={INK}
        strokeWidth="1.4"
        className="led"
        style={{ animationDelay: d }}
      />
    </g>
  );
}

export default function FoldingShirt({ step = 0, className = '' }) {
  const [fold, setFold] = useState(0);

  useEffect(() => {
    if (step < 3) {
      setFold(0);
      return;
    }
    const timers = [1, 2, 3, 4].map((n, i) => setTimeout(() => setFold(n), 150 + i * 620));
    return () => timers.forEach(clearTimeout);
  }, [step]);

  const fill = step >= 2 ? CLEAN : DIRTY;
  const folding = fold >= 1;
  const piece = {
    fill,
    stroke: folding ? INK : 'none',
    strokeWidth: 2,
    strokeLinejoin: 'round',
    style: { transition: 'fill 0.8s' },
  };
  const flip = (axis, x, y, on) => ({
    className: 'fold',
    style: { transformOrigin: `${x}px ${y}px`, transform: on ? (axis === 'x' ? 'scaleX(-1)' : 'scaleY(-1)') : 'none' },
  });

  return (
    <svg viewBox="0 0 240 240" className={className} role="img" aria-label="A T-shirt being picked up, tagged, washed and folded">
      <defs>
        <clipPath id="topHalf">
          <rect x="0" y="0" width="240" height="116" />
        </clipPath>
      </defs>

      {/* soft floor shadow */}
      <ellipse cx="120" cy="214" rx={fold >= 4 ? 48 : 70} ry="6" fill={INK} opacity={fold >= 4 ? 0.14 : 0.08} />

      <g
        className="fold"
        style={{ transformOrigin: '120px 116px', transform: fold >= 4 ? 'translateY(92px) scale(1.32)' : 'none' }}
      >
        <g clipPath={fold >= 3 ? 'url(#topHalf)' : undefined}>
          {/* centre panel first, so the sides fold over it */}
          <path d="M84 52 H102 Q120 70 138 52 H156 V180 H84 Z" {...piece} />
          {/* left side + sleeve */}
          <g {...flip('x', 84, 0, fold >= 2)}>
            <path d="M84 52 L64 60 V180 H84 Z" {...piece} />
            <g {...flip('x', 64, 0, fold >= 1)}>
              <path d="M64 60 L42 74 L50 94 L64 88 Z" {...piece} />
            </g>
          </g>
          {/* right side + sleeve */}
          <g {...flip('x', 156, 0, fold >= 2)}>
            <path d="M156 52 L176 60 V180 H156 Z" {...piece} />
            <g {...flip('x', 176, 0, fold >= 1)}>
              <path d="M176 60 L198 74 L190 94 L176 88 Z" {...piece} />
            </g>
          </g>
        </g>

        {/* flat outline, shown until folding starts */}
        <path
          d="M102 52 Q120 70 138 52 L176 60 L198 74 L190 94 L176 88 V180 H64 V88 L50 94 L42 74 L64 60 Z"
          fill="none"
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
          className="fade"
          style={{ opacity: folding ? 0 : 1 }}
        />
        <path d="M108 56 Q120 66 132 56" fill="none" stroke={INK} strokeWidth="1.5" className="fade" style={{ opacity: folding ? 0 : 0.6 }} />

        {/* fold guides */}
        <g stroke={INK} strokeWidth="1" strokeDasharray="3 4" className="fade" style={{ opacity: step === 3 && !folding ? 0.35 : 0 }}>
          <line x1="84" y1="58" x2="84" y2="176" />
          <line x1="156" y1="58" x2="156" y2="176" />
          <line x1="68" y1="116" x2="172" y2="116" />
        </g>

        {/* bottom flap that folds up */}
        <g {...flip('y', 0, 116, fold >= 3)}>
          <rect
            x="84"
            y="116"
            width="72"
            height="64"
            fill={fill}
            stroke={INK}
            strokeWidth="2"
            style={{ opacity: fold >= 3 ? 1 : 0, transition: fold >= 3 ? 'none' : 'opacity 0.4s' }}
          />
        </g>

        {/* paper band */}
        <g
          className="fold"
          style={{ transformOrigin: '120px 84px', transform: fold >= 4 ? 'scaleX(1)' : 'scaleX(0)', opacity: fold >= 4 ? 1 : 0 }}
        >
          <rect x="78" y="76" width="84" height="16" fill="#FBFAF7" stroke={INK} strokeWidth="1.6" />
          <text x="120" y="88" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, Menlo, monospace" letterSpacing="1" fill={INK}>
            14 / 14 ✓
          </text>
        </g>

        {/* stains */}
        {stains.map((s, i) => (
          <ellipse
            key={i}
            {...s}
            fill="#8A6A4F"
            className="fade"
            style={{
              opacity: step < 2 ? 0.55 : 0,
              transform: step < 2 ? 'none' : 'scale(0.2)',
              transformOrigin: `${s.cx}px ${s.cy}px`,
              transformBox: 'view-box',
            }}
          />
        ))}
      </g>

      {/* hang tag on the sleeve */}
      <g
        style={{
          transformOrigin: '190px 94px',
          transformBox: 'view-box',
          transform: step >= 1 && fold < 1 ? 'scale(1) rotate(8deg)' : 'scale(0) rotate(-30deg)',
          transition: 'transform 0.6s var(--ease-spring)',
        }}
      >
        <path d="M190 94 C194 102 190 106 196 112" fill="none" stroke={INK} strokeWidth="1.2" />
        <rect x="184" y="110" width="26" height="34" rx="2" fill="#FBFAF7" stroke={INK} strokeWidth="1.6" />
        <circle cx="197" cy="116" r="2" fill="none" stroke={INK} strokeWidth="1.2" />
        <text x="197" y="131" textAnchor="middle" fontSize="7" fontFamily="ui-monospace, Menlo, monospace" fill={INK}>
          No.
        </text>
        <text x="197" y="140" textAnchor="middle" fontSize="7" fontFamily="ui-monospace, Menlo, monospace" fill={INK}>
          114
        </text>
      </g>

      {/* wash bubbles */}
      <g style={{ opacity: step === 2 ? 1 : 0, transition: 'opacity 0.6s' }}>
        {[60, 92, 128, 160, 184, 110].map((x, i) => (
          <circle
            key={i}
            cx={x}
            cy={210}
            r={3 + (i % 3) * 2}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="1.2"
            className="bubble"
            style={{ animationDelay: `${i * 0.45}s`, animationDuration: '2.6s' }}
          />
        ))}
      </g>

      {sparkles.map((s, i) => (
        <Sparkle key={i} {...s} show={step >= 2} />
      ))}
    </svg>
  );
}
