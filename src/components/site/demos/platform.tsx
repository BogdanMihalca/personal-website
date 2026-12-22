// Simulated: generic module names and versions, nothing is deployed anywhere
const modules = [
  { name: "Applications", x: 22, color: "--sea", version: 12 },
  { name: "Repayments", x: 192, color: "--hill", version: 7 },
  { name: "Partner pages", x: 362, color: "--roof", version: 21 },
];

import { clay } from "./clay";

/** A block of clay: its side below, its top above */
function Slab(props: { x: number; y: number; width: number; color: string }) {
  const { color, y, ...box } = props;
  return (
    <>
      <rect {...box} y={y + 6} height="52" rx="10" fill={clay(color, 62)} />
      <rect {...box} y={y} height="52" rx="10" fill={clay(color, 26)} />
    </>
  );
}

/** Which module the nth deploy ships, and the versions after it */
function deployState(deploys: number) {
  const versions = modules.map(({ version }) => version);
  for (let i = 0; i < deploys; i += 1) versions[i % modules.length] += 1;
  return { versions, last: deploys > 0 ? (deploys - 1) % modules.length : -1 };
}

interface PlatformDemoProps {
  /** How many modules have been deployed so far */
  attempts?: number;
  /** "off" keeps screen readers quiet while the demo plays by itself */
  live?: "off" | "polite";
  onInject?: () => void;
  onReset?: () => void;
}

export function PlatformDemo({
  attempts = 0,
  live,
  onInject,
  onReset,
}: PlatformDemoProps) {
  const { versions, last } = deployState(attempts);
  const shipped = last >= 0 ? modules[last] : null;

  return (
    <figure
      aria-label="Simulated micro-frontend deployment"
      className="demo-frame bg-surface"
    >
      <svg
        viewBox="0 0 520 200"
        className="block w-full font-sans"
        role="img"
        aria-label={`A shell application loading three modules that deploy on their own.${shipped ? ` ${shipped.name} was just deployed while the others kept running.` : ""}`}
      >
        <rect width="520" height="200" fill={clay("--sea", 9)} />
        <path
          d="M260 72V104H82V128M260 104V128M260 104H422V128"
          fill="none"
          stroke={clay("--ink", 30)}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <g textAnchor="middle" fill="var(--ink)">
          <Slab x={175} y={20} width={170} color="--gold" />
          <text
            x="260"
            y="44"
            className="text-[17px] md:text-[15px]"
            fontWeight="600"
          >
            Loan suite shell
          </text>
          <text
            x="260"
            y="61"
            className="num text-[14px] md:text-[11px]"
            fill="var(--muted)"
          >
            loads modules live
          </text>
          {modules.map(({ name, x, color }, i) => (
            <g key={name}>
              <Slab x={x} y={128} width={136} color={color} />
              {i === last && (
                <rect
                  key={attempts}
                  className="flash"
                  x={x}
                  y={128}
                  width="136"
                  height="52"
                  rx="10"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.5"
                />
              )}
              <text x={x + 68} y="151" className="text-[17px] md:text-[14px]">
                {name}
              </text>
              <text
                x={x + 68}
                y="168"
                className="num text-[14px] md:text-[11px]"
                fill={i === last ? "var(--accent)" : "var(--muted)"}
              >
                v1.{versions[i]}
                {i === last ? " · live" : ""}
              </text>
            </g>
          ))}
        </g>
      </svg>
      <figcaption className="demo-strip">
        <div className="flex items-center justify-between gap-3">
          <p className="label text-muted max-md:min-h-[3lh]">
            Simulated · {attempts} {attempts === 1 ? "deploy" : "deploys"} · 0
            downtime
          </p>
          <div className="flex shrink-0 items-center gap-2">
            {onReset && attempts > 0 && (
              <button
                type="button"
                className="chip"
                onClick={onReset}
                aria-label="Reset deploys"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              className="chip shrink-0 border-ink"
              onClick={onInject}
            >
              Deploy next module
            </button>
          </div>
        </div>
        <div
          role="log"
          aria-live={live}
          className="mt-2.5 grid text-sm [&>*]:[grid-area:1/1]"
        >
          {/* The longest message, unseen, holds the height for every other */}
          <div aria-hidden className="invisible">
            <p className="num text-[12px]">
              Partner pages v1.99 → v1.100 deployed on its own
            </p>
            <p className="mt-1.5">
              The shell and the other modules kept running on their own
              versions. No shared release, no waiting on another team.
            </p>
          </div>
          {shipped ? (
            <div key={attempts} className="late [animation-delay:350ms]">
              <p className="num text-[12px] text-accent">
                {shipped.name} v1.{versions[last] - 1} → v1.{versions[last]}{" "}
                deployed on its own
              </p>
              <p className="mt-1.5 text-body">
                The shell and the other modules kept running on their own
                versions. No shared release, no waiting on another team.
              </p>
            </div>
          ) : (
            <p className="text-body">
              Each module ships when it is ready. Deploy one and watch the rest
              stay put.
            </p>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
