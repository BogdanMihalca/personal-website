import Link from "next/link";
import type { CSSProperties } from "react";
import labels from "@/components/site/home/poster-labels.json";
import { home, person } from "@/site.config";
import { Arrow } from "../arrow";
import { PassCard } from "./pass-card";

const { pack } = home.scene;

const poster = (theme: string, size: string, type: string) =>
  `/hero/${pack}-${theme}-${size}.${type}`;

const posterImage = (theme: string, size: string) =>
  `image-set(url("${poster(theme, size, "avif")}") type("image/avif"), url("${poster(theme, size, "webp")}") type("image/webp"))`;

const posters = {
  "--poster-chalk-phone": posterImage("chalk", "phone"),
  "--poster-chalk-desktop": posterImage("chalk", "desktop"),
  "--poster-obsidian-phone": posterImage("obsidian", "phone"),
  "--poster-obsidian-desktop": posterImage("obsidian", "desktop"),
} as CSSProperties;

/** Scene labels are HTML, so they stay crisp. Positions come from the poster script. */
function SceneLabels({ size }: { size: "phone" | "desktop" }) {
  return (
    <div className={size === "phone" ? "md:hidden" : "max-md:hidden"}>
      {labels[size].map(({ text, x, y, below }) => (
        <span
          key={text}
          className="label absolute -translate-x-1/2 rounded-sm border border-line bg-surface px-1.5 py-[3px] text-[9px] leading-none whitespace-nowrap text-accent md:text-[10px]"
          style={{
            left: `calc(50% + ${x}px)`,
            top: y + (below ? 14 : size === "phone" ? -50 : -66),
          }}
        >
          {text}
        </span>
      ))}
    </div>
  );
}

/**
 * CSS picks the poster, so the browser would find it late. These preloads match
 * the default theme and only the fitting one is fetched.
 */
const preloads = [
  { theme: "chalk", scheme: "light" },
  { theme: "obsidian", scheme: "dark" },
].flatMap(({ theme, scheme }) => [
  {
    href: poster(theme, "phone", "avif"),
    media: `(prefers-color-scheme: ${scheme}) and (max-width: 719.98px)`,
  },
  {
    href: poster(theme, "desktop", "avif"),
    media: `(prefers-color-scheme: ${scheme}) and (min-width: 720px)`,
  },
]);

/** A city without a landmark pack has no posters: the orbit alone stands in. */
function OrbitOnly() {
  return (
    <svg
      viewBox="0 0 1440 240"
      preserveAspectRatio="xMidYMid slice"
      className="mt-6 block h-[180px] w-full md:h-[240px]"
      aria-hidden
    >
      <path
        d="M-20 220Q720 -80 1460 220"
        fill="none"
        stroke="var(--accent)"
        strokeOpacity="0.5"
        strokeWidth="1.5"
        strokeDasharray="10 12"
      />
      <circle cx="900" cy="79" r="6" fill="var(--accent)" />
    </svg>
  );
}

export function Hero() {
  return (
    <div className="overflow-hidden border-b border-line">
      {pack &&
        preloads.map(({ href, media }) => (
          <link
            key={href}
            rel="preload"
            as="image"
            type="image/avif"
            fetchPriority="high"
            href={href}
            media={media}
          />
        ))}
      <div className="wrap grid-12 pt-7 md:pt-14">
        <p className="label col-span-8 mb-5 text-muted">
          {person.role} · {home.city}
        </p>
        <h1 className="col-span-8 text-[58px] leading-[0.92] font-semibold tracking-[-0.045em] md:text-[128px] md:leading-[0.9]">
          {person.firstName}
          <br />
          {person.lastName}
        </h1>
        <p className="col-span-6 mt-[18px] max-w-[34em] text-lg leading-[1.45] text-body md:mt-7 md:text-[22px]">
          I build products people trust with their money.{" "}
          <strong className="font-semibold text-ink">
            Production fintech for clients, my own apps on the side.
          </strong>{" "}
          Currently in orbit: WealthDash and PlanFlip.
        </p>
        <div className="col-span-7 mt-[22px] flex flex-wrap items-center gap-3 md:mt-8">
          <Link prefetch={false} href="/work" className="btn btn-primary">
            See the work
          </Link>
          <a href="/cv.pdf" className="btn">
            Download CV
          </a>
          <Link prefetch={false} href="/contact" className="btn btn-text">
            Work with me
            <Arrow />
          </Link>
        </div>
        <PassCard />
      </div>

      {pack ? (
        <div
          className="poster relative h-[380px] md:mt-2 md:h-[600px]"
          style={posters}
          aria-hidden
        >
          <SceneLabels size="phone" />
          <SceneLabels size="desktop" />
        </div>
      ) : (
        <OrbitOnly />
      )}
      <p className="sr-only">{home.scene.summary}</p>
    </div>
  );
}
