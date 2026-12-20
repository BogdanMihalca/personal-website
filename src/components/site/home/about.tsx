import Link from "next/link";
import { home, person } from "@/site.config";
import { Arrow } from "../arrow";
import { Channel } from "../channel";
import { Portrait } from "../portrait";

const statement =
  "I'm a full-stack engineer who cares how products feel, not just whether they pass the tests.";

const facts = [
  ["Based", home.city],
  ["Experience", `Since ${person.shippingSince}`],
  ["Speaks", person.languages.join(" · ")],
  ["Studied", "MSc, Oradea"],
];

export function About() {
  return (
    <Channel id="about" tone="about">
      <div data-reveal>
        <header className="flex items-baseline justify-between gap-4">
          <p className="label text-muted">CH-04 · About</p>
          <p className="label text-muted max-md:hidden">
            {home.previousCities.map(({ city }) => (
              <span key={city}>
                {city}
                <Arrow />{" "}
              </span>
            ))}
            {home.city}
          </p>
        </header>
        <h2 id="about-title" className="sr-only">
          About
        </h2>
        <div className="grid-12 mt-6 items-end lg:mt-10">
          <div className="col-span-9">
            {/* Brightens word by word with the scroll, see motion/scrub.ts */}
            <p
              data-scrub
              className="max-w-[21em] text-[30px] leading-[1.16] font-medium tracking-[-0.028em] md:text-[44px] lg:text-[58px] lg:leading-[1.08]"
            >
              {statement.split(" ").map((word, i) => (
                <span key={i}>{word} </span>
              ))}
            </p>
            <p className="voice mt-6 max-w-[30em] text-[23px] leading-[1.35] text-body md:text-[28px] lg:mt-8">
              I taught kids to code before I wrote code for a living, and I
              still look up when the ISS goes over.
            </p>
          </div>
          <div className="col-span-3 max-lg:mt-8">
            <Portrait className="w-full max-lg:max-w-[200px]" />
          </div>
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 lg:mt-20">
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt className="label text-muted">{name}</dt>
              <dd className="mt-1 text-lg font-medium md:text-xl">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8">
          <Link prefetch={false} href="/about" className="text-link personal">
            More about me
            <Arrow />
          </Link>
        </p>
      </div>
    </Channel>
  );
}
