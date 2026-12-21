import type { CSSProperties, ReactNode } from "react";

// The pieces every architecture diagram is drawn with. HTML rather than SVG, so
// text stays readable on phones; the motion is CSS only (see .arch in site.css)
// and stops for people who ask for less of it.

const vars = (values: Record<string, string | number>) =>
  values as CSSProperties;

interface BoxProps {
  title: string;
  /** What it is built with, in small type */
  tech?: string;
  /** The one box everything else hangs on */
  strong?: boolean;
  /** The colour of its top edge */
  tone?: string;
  className?: string;
  children?: ReactNode;
}

/** One part of the system, with an optional live sketch of what it does */
export function Box({
  title,
  tech,
  strong,
  tone = "--sea",
  className = "",
  children,
}: BoxProps) {
  return (
    <div
      className={`arch-box ${className}`}
      data-strong={strong || undefined}
      style={vars({ "--box": `var(${tone})` })}
    >
      <p className="text-[15px] leading-tight font-semibold">{title}</p>
      {tech && <p className="arch-tech mt-1">{tech}</p>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

interface WireProps {
  /** What travels along it */
  label?: string;
  /** Which way the data goes: down the page, up it, or both */
  flow?: "down" | "up" | "both";
  /** Side by side on wide screens, so the wire runs across */
  across?: boolean;
  /** Seconds for one dot to travel */
  speed?: number;
  dots?: number;
}

/** A connection with data moving along it */
export function Wire({
  label,
  flow = "down",
  across,
  speed = 2.2,
  dots = 2,
}: WireProps) {
  const ways = flow === "both" ? (["down", "up"] as const) : ([flow] as const);
  return (
    <div className="arch-wire" data-across={across || undefined} aria-hidden>
      {ways.flatMap((way) =>
        Array.from({ length: dots }, (_, i) => (
          <i
            key={`${way}${i}`}
            className="arch-dot"
            data-way={way}
            style={vars({
              animationDuration: `${speed}s`,
              animationDelay: `${(-speed * i) / dots + (way === "up" ? -speed / (dots * 2) : 0)}s`,
            })}
          />
        ))
      )}
      {label && <span className="arch-wire-label">{label}</span>}
    </div>
  );
}

/** Small labels that light up one after the other, like a request passing */
export function Steps({
  items,
  seconds = 0.9,
  className = "",
}: {
  items: string[];
  /** How long each stays lit */
  seconds?: number;
  className?: string;
}) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {items.map((item, i) => (
        <li
          key={item}
          className="arch-chip"
          data-step
          style={vars({
            animationDuration: `${items.length * seconds}s`,
            // Negative, so each starts mid-cycle and only one is lit at a time
            animationDelay: `${(i - items.length) * seconds}s`,
          })}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Quiet labels, no motion */
export function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item} className="arch-chip">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** A dashed area that holds parts of one kind, with its name on the border */
export function Zone({
  name,
  className = "",
  children,
}: {
  name: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`arch-zone ${className}`}>
      <p className="arch-zone-name">{name}</p>
      {children}
    </div>
  );
}
