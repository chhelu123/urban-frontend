// The UrbanWash "UR" mark, redrawn as a vector (same as /favicon.svg).
export default function LogoMark({ size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect width="100" height="100" rx="28" fill="#3B82F6" />
      <g fill="#FFFFFF" transform="translate(50 50) scale(1.17) translate(-50.6 -50)">
        <path d="M21.6 30H29.6V53.5A8.5 8.5 0 0 0 46.6 53.5V30H54.6V53.5A16.5 16.5 0 0 1 21.6 53.5Z" />
        <rect x="46.6" y="30" width="8" height="40" />
        <path
          fillRule="evenodd"
          d="M46.6 30H67.1A11.25 11.25 0 0 1 67.1 52.5H46.6ZM54.6 37.6V44.9H67.1A3.65 3.65 0 0 0 67.1 37.6Z"
        />
        <path d="M58.2 52.5H67.4L79.6 70H70.4Z" />
      </g>
    </svg>
  );
}
