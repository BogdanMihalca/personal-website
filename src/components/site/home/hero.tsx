import Link from "next/link";
import type { CSSProperties } from "react";
import labels from "@/components/site/home/poster-labels.json";
import { loadPack } from "@/scenes";
import { labelled } from "@/scenes/types";
import { home, person } from "@/site.config";
import { Arrow } from "../arrow";
import { PassCard } from "./pass-card";
import { SceneLoader } from "./scene/loader";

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
      viewBox="0 0 1440 600"
      preserveAspectRatio="xMidYMid slice"
      className="size-full"
    >
      <path
        d="M-20 320Q720 20 1460 320"
        fill="none"
        stroke="var(--accent)"
        strokeOpacity="0.5"
        strokeWidth="1.5"
        strokeDasharray="10 12"
      />
      <circle cx="900" cy="179" r="6" fill="var(--accent)" />
    </svg>
  );
}

export async function Hero() {
  const landmarks = labelled(await loadPack(pack));

  return (
    <div data-tone="hero" className="overflow-hidden">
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
      <div className="wrap grid-12 pt-6 md:pt-14">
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
        <p className="voice col-span-7 mt-3 text-[19px] leading-snug text-terracotta-ink md:mt-4 md:text-[23px]">
          — currently: shipping WealthDash, looking up when the ISS passes.
        </p>
        <div className="col-span-7 mt-[22px] flex flex-wrap items-center gap-2.5 max-md:[&_svg]:hidden max-md:[&>a]:px-3 md:mt-8 md:gap-3">
          <Link prefetch={false} href="/work" className="btn btn-primary">
            See the work
          </Link>
          <a href="/cv.pdf" className="btn">
            Download CV
          </a>
          <Link
            prefetch={false}
            href="/contact"
            className="btn btn-text max-md:px-0.5!"
          >
            Work with me
            <Arrow />
          </Link>
        </div>
        <PassCard />
      </div>

      <div className="hero-scene grain relative h-[380px] md:mt-2 md:h-[600px]">
        <div
          className={`hero-still absolute inset-0 ${pack ? "poster" : ""}`}
          style={pack ? posters : undefined}
          aria-hidden
        >
          {pack ? (
            <>
              <SceneLabels size="phone" />
              <SceneLabels size="desktop" />
            </>
          ) : (
            <OrbitOnly />
          )}
        </div>
        <SceneLoader pack={pack} />
        <svg
          className="thread-start"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d="M0 0Q100 12 100 100"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.5"
            strokeDasharray="5 7"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div className="sr-only">
        <p>{home.scene.summary}</p>
        {landmarks.length > 0 && (
          <ul aria-label="In the scene">
            {landmarks.map(({ name, quip }) => (
              <li key={name}>
                {name}
                {quip && `: ${quip}`}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
