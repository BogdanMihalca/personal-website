// Illustration only: generic names and a simulated log line.
const remotes = [
  { name: "Remote A", x: 30 },
  { name: "Remote B", x: 200 },
  { name: "Remote C", x: 370 },
];

export function PlatformPanel() {
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-surface">
      <svg
        viewBox="0 0 520 190"
        className="block w-full font-sans"
        role="img"
        aria-label="Illustration: one shell application loading three remote applications"
      >
        <path
          d="M260 68V100H90V124M260 100V124M260 100H430V124"
          fill="none"
          stroke="var(--muted)"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
        <g fontSize="15" textAnchor="middle" fill="var(--ink)">
          <rect
            x="190"
            y="24"
            width="140"
            height="44"
            rx="8"
            fill="var(--page)"
            stroke="var(--ink)"
          />
          <text x="260" y="51" fontWeight="600">
            Shell
          </text>
          {remotes.map(({ name, x }) => (
            <g key={name}>
              <rect
                x={x}
                y="124"
                width="120"
                height="42"
                rx="8"
                fill="var(--surface)"
                stroke="var(--line)"
              />
              <text x={x + 60} y="150">
                {name}
              </text>
            </g>
          ))}
        </g>
      </svg>
      <figcaption className="label flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-5 py-2.5 text-muted">
        <span>Simulated</span>
        <span className="text-accent">CSP · blocked inline script</span>
      </figcaption>
    </figure>
  );
}
