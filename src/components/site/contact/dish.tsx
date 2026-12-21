/** The ground-station dish in matte clay. It turns and its waves pulse while someone types. */
export function Dish() {
  return (
    <svg
      viewBox="0 0 220 170"
      className="dish w-[180px] md:w-[210px]"
      aria-hidden
    >
      <g
        className="dish-waves"
        fill="none"
        stroke="var(--accent)"
        strokeLinecap="round"
        strokeWidth="3"
      >
        <path d="M150 40q12-12 24 0" />
        <path d="M144 28q18-20 36 0" />
        <path d="M138 16q24-26 48 0" />
      </g>
      <ellipse cx="96" cy="160" rx="62" ry="7" fill="rgb(0 0 0 / 0.25)" />
      <path d="M78 158l12-48h14l12 48z" fill="#b9c2c9" />
      <path d="M78 158l12-48h6l-6 48z" fill="#d7dde1" />
      <rect x="64" y="150" width="66" height="10" rx="5" fill="#8f9aa4" />
      <g className="dish-head">
        <path d="M37 92a60 60 0 0 0 120 0z" fill="#e6e9ec" />
        <path
          d="M37 92a60 60 0 0 0 120 0z"
          fill="none"
          stroke="#c5ccd2"
          strokeWidth="3"
        />
        <ellipse cx="97" cy="92" rx="60" ry="9" fill="#cfd5da" />
        <path
          d="M97 92V52"
          stroke="#9aa5ae"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="97" cy="48" r="6" fill="var(--roof)" />
      </g>
    </svg>
  );
}
