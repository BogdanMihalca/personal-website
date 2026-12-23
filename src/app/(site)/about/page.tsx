import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader, Section } from "@/components/site/page-header";
import { InteractivePortrait } from "@/components/site/portrait";
import {
  CityTile,
  CoffeeTile,
  RunTile,
  SpaceTile,
} from "@/components/site/about/away";
import { Arrow } from "@/components/site/arrow";
import { Dots } from "@/components/site/dots";
import { Horizon } from "@/components/site/horizon";
import { CoffeeArt, StationArt } from "@/components/site/spot-art";
import { Trajectory } from "@/components/site/trajectory";
import { isOpen, journey } from "@/content/journey";
import { work } from "@/content/work";
import { daylight } from "@/lib/daylight";
import { getPassBook } from "@/lib/iss";
import { Breadcrumbs, fixedPageMetadata, JsonLd, personLd } from "@/lib/seo";
import { home, person, siteUrl } from "@/site.config";

export const metadata = fixedPageMetadata("/about");

interface Step {
  /** "Now" for where things stand today */
  year: number | "Now";
  when: string;
  role: string;
  place: string;
  text: string;
  aside?: string;
  /** A page that tells more */
  link?: { href: string; label: string };
}

const timeline: Step[] = [
  {
    year: "Now",
    when: "Since Jul 2021",
    role: "Software engineer, and my own products after hours",
    place: "Lateral Group",
    text: "Client work across the stack, mostly in fintech: the kind of code where a rounding error is a real error. Along the way, mapping and route navigation, a research collaboration platform, leave management, and a microfrontend platform in lending. Mostly React, TypeScript, Node and GraphQL. After hours I build my own: WealthDash and PlanFlip are live, and there is always a next one on the desk.",
    aside: "The clients keep me careful. My own products keep me curious.",
    link: { href: "/work", label: "See what I'm building" },
  },
  {
    year: 2022,
    when: "2022 to 2024",
    role: "MSc, Computer and IT Administration and Management",
    place: "University of Oradea",
    text: "Studied alongside the job at Lateral Group. My dissertation was the Fake News Detector: a BERT model that sorts Romanian news into real news, fake news, misinformation, propaganda and satire, and now runs in the browser.",
    link: { href: "/work/fake-news-detector", label: "See the dissertation" },
  },
  {
    year: 2021,
    when: "Apr to Jun 2021",
    role: "React developer, intern",
    place: "Lateral Group",
    text: "Learned React properly, then built things with it until it stuck.",
  },
  {
    year: 2020,
    when: "Mar 2020 to Jun 2021",
    role: "Trainer",
    place: "Logiscool România",
    text: "Taught children to think in steps with Scratch, and teenagers to build games in JavaScript.",
    aside: "Nothing tests an explanation like a room of ten-year-olds.",
  },
  {
    year: 2018,
    when: "2018 to 2022",
    role: "BSc, Computer Science",
    place: "University of Oradea",
    text: "Where it started. From 2020 I worked alongside it, first teaching code to children, then writing React for clients.",
  },
];

const facts: [string, ReactNode[]][] = [
  ["Based", [home.city]],
  ["Before", home.previousCities.map(({ city }) => city)],
  ["Speaks", [<Dots key="languages" items={person.languages} />]],
  [
    "Studied",
    [
      "MSc, Computer and IT Administration and Management, 2024",
      "BSc, Computer Science, 2022",
      "University of Oradea",
    ],
  ],
];

export default async function AboutPage() {
  const book = await getPassBook();
  return (
    <>
      <Breadcrumbs trail={[["About", "/about"]]} />
      <JsonLd data={personLd} />
      <PageHeader
        tone="about"
        title="About"
        model="globe"
        intro={`I'm ${person.firstName}, a full-stack product engineer in ${home.city}. I care how products feel, not just whether they pass the tests.`}
      />

      {/* Only on paper, where the page is a short CV */}
      <div className="paper-cv wrap">
        <p className="paper-name">{person.name}</p>
        <p>
          {person.role} · {home.city}
        </p>
        <p>
          {[person.email, siteUrl, person.linkedin, person.github]
            .map((line) => line.replace(/^https:\/\/(www\.)?|\/$/g, ""))
            .join(" · ")}
        </p>
      </div>

      <div className="about-intro">
        <div className="wrap grid-12 py-6 md:py-10">
          <div className="col-span-3 max-lg:mb-8 max-lg:max-w-[240px]">
            <InteractivePortrait defaultMode="clay" priority />
          </div>
          <div className="col-span-6 space-y-5 text-lg leading-[1.5] text-body md:text-[21px]">
            <p>
              I&apos;ve been shipping software since {person.shippingSince}. By
              day that means production work for clients, much of it in fintech.
              Around it I build and run my own apps: WealthDash, PlanFlip and a
              Romanian fake-news detector.
            </p>
            <p>
              Running your own product changes how you write code for other
              people. You stop admiring the architecture and start asking who
              gets the email when it breaks.
            </p>
            <p>
              Before any of that I taught kids to code. Away from the desk
              it&apos;s specialty coffee, hybrid strength and running training,
              exploring {home.city}, and anything about space and where
              technology goes next. I still look up when the ISS goes over.
            </p>
            <p className="flex flex-wrap gap-3 pt-2">
              <a
                href="/cv.pdf"
                target="_blank"
                rel="noopener"
                className="btn btn-primary"
              >
                Download CV
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <Link prefetch={false} href="/contact" className="btn">
                Work with me
              </Link>
            </p>
          </div>
          <dl className="facts plate col-span-3 max-lg:mt-10 lg:self-start">
            {facts.map(([name, values]) => (
              <div key={name}>
                <dt className="meta text-muted">{name}</dt>
                {values.map((value, i) => (
                  <dd key={i} className="mt-1 text-[15px] leading-snug">
                    {value}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="tint tint-about mt-[calc(var(--hills)+8px)]">
        <Horizon shape="wide" />
        <section
          aria-labelledby="away-title"
          className="no-print wrap py-8 md:py-12"
        >
          <h2
            id="away-title"
            className="text-[24px] leading-tight tracking-[-0.015em]"
          >
            Away from the desk
          </h2>
          <ul className="away mt-5">
            <CoffeeTile art={<CoffeeArt size={72} />} />
            <RunTile />
            <SpaceTile art={<StationArt name="iss" size={72} />} book={book} />
            <CityTile {...daylight()} />
          </ul>
        </section>

        <Trajectory />
      </div>
      {/* The page again, over the tint */}
      <div className="tint-end no-print">
        <Horizon shape="low" />
      </div>

      {/* The photos live in the 3D world; here they are as plain text */}
      <section className="no-print sr-only" aria-labelledby="photos-title">
        <h2 id="photos-title">Photos in the 3D world</h2>
        {journey.filter(isOpen).map(({ id, city, photos }) => (
          <section key={id} aria-label={city}>
            <h3>{city}</h3>
            <ul>
              {photos.map((photo) => (
                <li key={photo.id}>
                  {photo.title}
                  {photo.dateTaken && `, ${photo.dateTaken}`}:{" "}
                  {photo.placeholder
                    ? "placeholder, photo and story to follow"
                    : photo.summary}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <section className="paper-cv wrap" aria-label="Selected work">
        <h2>Selected work</h2>
        <ul>
          {work.map(({ slug, name, summary, stack }) => (
            <li key={slug}>
              <strong>{name}.</strong> {summary} <em>{stack.join(", ")}</em>
            </li>
          ))}
        </ul>
      </section>

      <Section title="Timeline">
        <ol className="spine">
          {timeline.map(({ year, when, role, place, text, aside, link }) => (
            <li
              key={when}
              data-now={year === "Now" || undefined}
              className="pb-10 last:pb-0 md:grid md:grid-cols-9 md:gap-6"
            >
              <div className="max-md:mb-2 md:col-span-2">
                <p className="num text-[19px] leading-none" aria-hidden>
                  {year}
                </p>
                <p className="label mt-2 text-muted">{when}</p>
              </div>
              <div className="md:col-span-7">
                <h3 className="text-xl font-medium tracking-[-0.015em]">
                  {role}{" "}
                  <span className="font-normal text-muted">· {place}</span>
                </h3>
                <p className="mt-2 max-w-[60ch] text-body">{text}</p>
                {aside && <p className="aside mt-3">{aside}</p>}
                {link && (
                  <p className="mt-3">
                    <Link href={link.href} className="text-link">
                      {link.label}
                      <Arrow />
                    </Link>
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}
