import Link from "next/link";
import { Arrow } from "@/components/site/arrow";
import { PageHeader, Section } from "@/components/site/page-header";
import { Breadcrumbs, fixedPageMetadata, JsonLd, personLd } from "@/lib/seo";
import { home, person } from "@/site.config";

export const metadata = fixedPageMetadata("/about");

const timeline = [
  {
    when: "Jul 2021 to now",
    role: "Software engineer",
    place: "Lateral Group",
    text: "Client work across the stack: mapping and route navigation, a research collaboration platform, leave management, and a microfrontend platform in lending. Mostly React, TypeScript, Node and GraphQL.",
  },
  {
    when: "Apr to Jun 2021",
    role: "React developer, intern",
    place: "Lateral Group",
    text: "Learned React properly, then built things with it until it stuck.",
  },
  {
    when: "Mar 2020 to Jun 2021",
    role: "Trainer",
    place: "Logiscool România",
    text: "Taught children to think in steps with Scratch, and teenagers to build games in JavaScript. Nothing tests an explanation like a room of ten-year-olds.",
  },
];

const education = [
  {
    when: "2024",
    title:
      "Master's degree, Computer and Information Technology Administration and Management",
    place: "University of Oradea",
  },
  {
    when: "2022",
    title: "Bachelor's degree, Computer Science",
    place: "University of Oradea",
  },
];

const languageNames = new Intl.DisplayNames("en", { type: "language" });

export default function AboutPage() {
  return (
    <>
      <Breadcrumbs trail={[["About", "/about"]]} />
      <JsonLd data={personLd} />
      <PageHeader
        label="About"
        title="About"
        intro={`I'm ${person.firstName}, a full-stack product engineer in ${home.city}. I care how products feel, not just whether they pass the tests.`}
      />

      <div className="border-b border-line">
        <div className="wrap grid-12 py-9 md:py-14">
          <div className="col-span-3 max-lg:mb-8 max-lg:max-w-[240px]">
            {/* Placeholder until the portrait arrives */}
            <div
              role="img"
              aria-label={`Placeholder for a portrait of ${person.name}`}
              className="flex aspect-[4/5] items-end rounded-xl border border-line bg-surface p-4"
            >
              <span className="label text-muted">Portrait to follow</span>
            </div>
          </div>
          <div className="col-span-7 space-y-5 text-lg leading-[1.5] text-body md:text-[21px]">
            <p>
              I&apos;ve been shipping software since {person.shippingSince}. By
              day that means production work for clients, much of it in fintech.
              Around it I build and run two products of my own, WealthDash and
              PlanFlip.
            </p>
            <p>
              Running your own product changes how you write code for other
              people. You stop admiring the architecture and start asking who
              gets the email when it breaks.
            </p>
            <p>
              Before any of that I taught kids to code. Away from the desk
              it&apos;s travel, photography and drones, and I still look up when
              the ISS goes over.
            </p>
            <p className="flex flex-wrap gap-3 pt-2">
              <a href="/cv.pdf" className="btn btn-primary">
                Download CV
              </a>
              <Link prefetch={false} href="/contact" className="btn">
                Work with me
              </Link>
            </p>
          </div>
        </div>
      </div>

      <Section title="Timeline">
        <ol>
          {timeline.map(({ when, role, place, text }) => (
            <li
              key={when}
              className="border-t border-line py-6 first:border-t-0 first:pt-0 md:grid md:grid-cols-9 md:gap-6"
            >
              <p className="label text-muted max-md:mb-2 md:col-span-2 md:pt-1">
                {when}
              </p>
              <div className="md:col-span-7">
                <h3 className="text-xl font-semibold tracking-[-0.015em]">
                  {role}{" "}
                  <span className="font-normal text-muted">· {place}</span>
                </h3>
                <p className="mt-2 max-w-[60ch] text-body">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Education">
        <ol>
          {education.map(({ when, title, place }) => (
            <li
              key={when}
              className="border-t border-line py-6 first:border-t-0 first:pt-0 md:grid md:grid-cols-9 md:gap-6"
            >
              <p className="label text-muted max-md:mb-2 md:col-span-2 md:pt-1">
                {when}
              </p>
              <div className="md:col-span-7">
                <h3 className="max-w-[34em] text-xl leading-snug font-semibold tracking-[-0.015em]">
                  {title}
                </h3>
                <p className="mt-1 text-muted">{place}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Languages">
        <p className="text-lg text-body md:text-xl">
          {person.languages
            .map((code) => languageNames.of(code.toLowerCase()))
            .join(", ")}
        </p>
      </Section>

      <Section title="Places">
        <p className="text-lg text-body md:text-xl">
          {home.previousCities.map((city) => (
            <span key={city}>
              {city}
              <Arrow />{" "}
            </span>
          ))}
          {home.city}
        </p>
      </Section>
    </>
  );
}
