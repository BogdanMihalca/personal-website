import type { ReactNode } from "react";
import Link from "next/link";
import { home, person } from "@/site.config";
import { Arrow } from "../arrow";
import { Channel } from "../channel";
import { Dots } from "../dots";
import { Portrait } from "../portrait";
import { CoffeeArt, RunArt } from "../spot-art";

const statement =
  "I'm a full-stack engineer who cares how products feel, not just whether they pass the tests.";

const facts: [string, ReactNode][] = [
  ["Based", home.city],
  ["Experience", `Since ${person.shippingSince}`],
  ["Speaks", <Dots key="languages" items={person.languages} />],
  ["Studied", "MSc, Oradea"],
];

export function About() {
  return (
    <Channel id="about" tone="about" channel="CH-04" horizon="steep">
      <div data-reveal>
        <h2 id="about-title" className="sr-only">
          About
        </h2>
        <div className="grid-12 items-end">
          <div className="col-span-9">
            {/* Brightens word by word with the scroll, see motion/scrub.ts */}
            <p
              data-scrub
              className="max-w-[21em] font-display text-[32px] leading-[1.14] font-semibold tracking-[-0.022em] md:text-[44px] lg:text-[58px] lg:leading-[1.08]"
            >
              {statement.split(" ").map((word, i) => (
                <span key={i}>{word} </span>
              ))}
            </p>
            <div className="mt-8 flex items-end gap-5 lg:mt-10">
              <p className="max-w-[46ch] text-lg leading-[1.5] text-body md:text-[21px]">
                I taught kids to code before I wrote code for a living, and I
                still look up when the ISS goes over. Away from the desk
                it&apos;s good coffee and long runs.
              </p>
              <span className="small-art flex flex-none gap-2 max-md:hidden">
                <CoffeeArt size={84} />
                <RunArt size={84} />
              </span>
            </div>
          </div>
          <div className="col-span-3 max-lg:mt-8">
            <Portrait className="w-full max-lg:max-w-[200px]" />
          </div>
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 lg:mt-20">
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt className="meta text-muted">{name}</dt>
              <dd className="mt-0.5 text-lg font-semibold md:text-xl">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 flex flex-wrap items-baseline gap-x-7 gap-y-2">
          <Link prefetch={false} href="/about" className="text-link personal">
            More about me
            <Arrow />
          </Link>
          <WayHere />
        </p>
      </div>
    </Channel>
  );
}

/** The flight from the last city to this one. It leads into the world. */
function WayHere() {
  const { city: before } = home.previousCities.at(-1) ?? {};
  if (!before) return null;
  const way = (
    <>
      {before}
      <svg viewBox="0 0 96 26" className="h-[26px] w-24" aria-hidden>
        <path className="way-arc" d="M4 23Q48-9 92 23" />
        <circle cx="4" cy="23" r="2.5" />
        <circle cx="92" cy="23" r="2.5" />
        <path className="way-plane" d="M-5-3.4 5 0-5 3.4-3 0Z" />
      </svg>
      <span className="sr-only"> to </span>
      {home.city}
    </>
  );
  const className = "way meta inline-flex items-end gap-2 text-muted";
  return home.scene.pack ? (
    <a href={`#world/${home.scene.pack}`} className={className}>
      {way}
    </a>
  ) : (
    <span className={className}>{way}</span>
  );
}
