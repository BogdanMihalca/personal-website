import { home, person } from "@/site.config";
import { Fragment } from "react";
import { Arrow } from "../arrow";
import { Channel } from "../channel";

const facts = [
  ["Based", home.city],
  ["Experience", `Since ${person.shippingSince}`],
  ["Speaks", person.languages.join(" · ")],
  ["Studied", "MSc, Oradea"],
];

export function About() {
  return (
    <Channel
      id="about"
      code="CH-04"
      name="About"
      title="About"
      value={
        <>
          {home.previousCities.map((city) => (
            <Fragment key={city}>
              {city}
              <Arrow />{" "}
            </Fragment>
          ))}
          {home.city}
        </>
      }
    >
      <div data-reveal className="grid-12 pb-[52px] md:pt-5 md:pb-[72px]">
        <p className="col-span-6 col-start-4 max-w-[26em] text-[23px] leading-[1.3] font-medium tracking-[-0.02em] md:text-[30px]">
          I&apos;m a full-stack engineer who cares how products feel, not just
          whether they pass the tests.{" "}
          <span className="text-muted">
            I taught kids to code before I wrote code for a living, and I still
            look up when the ISS goes over.
          </span>
        </p>
        <dl className="col-span-6 col-start-4 mt-9 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-line md:grid-cols-4">
          {facts.map(([name, value]) => (
            <div key={name} className="pt-3.5">
              <dt className="label text-muted">{name}</dt>
              <dd className="mt-1 text-[15px] font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Channel>
  );
}
