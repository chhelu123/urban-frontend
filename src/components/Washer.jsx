// Front-loading washing machine, drawn in SVG, with a tumbling drum.
const INK = '#15171C';

const tee = 'M-22 -16 L-9 -22 Q0 -15 9 -22 L22 -16 L30 -4 L20 2 L16 -5 L16 22 L-16 22 L-16 -5 L-20 2 L-30 -4 Z';
const sock = 'M-7 -22 H7 V4 Q7 10 13 12 L19 14 Q24 18 19 22 H-1 Q-9 22 -9 12 Z';
const shorts = 'M-18 -16 H18 L22 18 H5 L0 0 L-5 18 H-22 Z';

const garments = [
  { d: tee, fill: '#FF6B4A', x: 0, y: -52, r: 12 },
  { d: sock, fill: '#FFC83D', x: 50, y: 18, r: 120 },
  { d: shorts, fill: '#3CC79C', x: -48, y: 22, r: -140 },
  { d: tee, fill: '#FFFFFF', x: 8, y: 46, r: 200, s: 0.75 },
  { d: sock, fill: '#1F4FD1', x: -40, y: -28, r: -60, s: 0.8 },
];

const bubbles = [
  { cx: 140, r: 5, delay: '0s' },
  { cx: 205, r: 3.5, delay: '1.1s' },
  { cx: 168, r: 6, delay: '2s' },
  { cx: 228, r: 4, delay: '0.6s' },
  { cx: 120, r: 3, delay: '2.6s' },
];

export default function Washer({ className = '' }) {
  return (
    <svg viewBox="0 0 360 440" className={className} role="img" aria-label="A washing machine tumbling clothes">
      <defs>
        <clipPath id="glass">
          <circle cx="180" cy="250" r="96" />
        </clipPath>
        <radialGradient id="glassTint" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#F2F7FF" />
          <stop offset="1" stopColor="#BCD4FF" />
        </radialGradient>
      </defs>

      <g className="shake">
        {/* feet */}
        <rect x="40" y="410" width="40" height="14" rx="4" fill={INK} />
        <rect x="280" y="410" width="40" height="14" rx="4" fill={INK} />

        {/* body */}
        <rect x="12" y="12" width="336" height="402" rx="30" fill="#FBFAF7" stroke={INK} strokeWidth="2.5" />
        <line x1="12" y1="92" x2="348" y2="92" stroke={INK} strokeWidth="2" />

        {/* control panel */}
        <rect x="36" y="36" width="58" height="32" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <rect x="42" y="44" width="20" height="6" rx="3" fill="#BCD4FF" />
        <rect x="112" y="36" width="104" height="32" rx="6" fill={INK} />
        <text x="164" y="57" textAnchor="middle" fill="#7EE2C0" fontSize="13" fontFamily="ui-monospace, Menlo, monospace" letterSpacing="1.5">
          40° · 1200
        </text>
        <circle cx="262" cy="52" r="9" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <circle cx="306" cy="52" r="18" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <line x1="306" y1="52" x2="306" y2="38" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />

        {/* door */}
        <circle cx="180" cy="250" r="132" fill="#EEF1F6" stroke={INK} strokeWidth="2.5" />
        <circle cx="180" cy="250" r="112" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <rect x="302" y="232" width="12" height="36" rx="6" fill={INK} />

        {/* glass + inside */}
        <circle cx="180" cy="250" r="96" fill="url(#glassTint)" />
        <g clipPath="url(#glass)">
          <g className="drum">
            {garments.map((g, i) => (
              <path
                key={i}
                d={g.d}
                fill={g.fill}
                stroke={INK}
                strokeWidth="2"
                strokeLinejoin="round"
                transform={`translate(${180 + g.x} ${250 + g.y}) rotate(${g.r}) scale(${g.s || 1})`}
              />
            ))}
          </g>
          {/* water */}
          <g className="slosh">
            <path
              d="M60 282 q15 -10 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V360 H60 Z"
              fill="#1F4FD1"
              opacity="0.22"
            />
          </g>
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
        <circle cx="180" cy="250" r="96" fill="none" stroke={INK} strokeWidth="2.5" />
        {/* glare */}
        <path d="M118 210 A72 72 0 0 1 170 172" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
      </g>
    </svg>
  );
}
