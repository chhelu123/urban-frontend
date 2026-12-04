// Laundry care-label style symbols (simplified ISO 3758 shapes).
const tub = 'M5 13 L9 32 H31 L35 13';
const tubTop = 'M5 13 q3.75 -3.5 7.5 0 t7.5 0 t7.5 0 t7.5 0';
const iron = 'M7 30 H34 V27 Q34 15 22 15 H15 Q9 15 7 22 Z';

function Dots({ n, y, x0 = 20, gap = 5 }) {
  const start = x0 - ((n - 1) * gap) / 2;
  return Array.from({ length: n }, (_, i) => (
    <circle key={i} cx={start + i * gap} cy={y} r="1.5" fill="currentColor" stroke="none" />
  ));
}

const shapes = {
  wash: (
    <>
      <path d={tub} />
      <path d={tubTop} />
      <Dots n={2} y={24} />
    </>
  ),
  handwash: (
    <>
      <path d={tub} />
      <path d={tubTop} />
      <path d="M15 25 V19 M18.5 25 V17.5 M22 25 V17.5 M25.5 25 V19 M14 25 H27" />
    </>
  ),
  iron2: (
    <>
      <path d={iron} />
      <path d="M13 15 V11 H29" />
      <Dots n={2} y={23} x0={22} />
    </>
  ),
  iron3: (
    <>
      <path d={iron} />
      <path d="M13 15 V11 H29" />
      <Dots n={3} y={23} x0={22} />
    </>
  ),
  dryclean: (
    <>
      <circle cx="20" cy="20" r="14" />
      <text x="20" y="26" textAnchor="middle" fontSize="16" fontFamily="Newsreader, Georgia, serif" fill="currentColor" stroke="none">
        P
      </text>
    </>
  ),
  tumble: (
    <>
      <rect x="6" y="6" width="28" height="28" />
      <circle cx="20" cy="20" r="10" />
      <Dots n={1} y={20} />
    </>
  ),
  bleach: (
    <>
      <path d="M20 6 L35 33 H5 Z" />
      <path d="M17 18 L13 27 M23 18 L19 27" />
    </>
  ),
  shoe: (
    <>
      <path d="M5 30 V19 L12 17 L18 22 L28 24.5 Q35 26 35 30 V31 H5 Z" />
      <path d="M5 27.5 H35 M13 20.5 L15.5 19 M15.5 23 L18 21.5" />
    </>
  ),
};

export default function CareIcon({ name, size = 36, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  );
}
