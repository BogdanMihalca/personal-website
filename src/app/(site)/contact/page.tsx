import localFont from "next/font/local";
import { Desk, Readout } from "@/components/site/contact/desk";
import { DeskForm } from "@/components/site/contact/desk-form";
import { NextPass } from "@/components/site/contact/next-pass";
import { Scene } from "@/components/site/contact/scene";
import { StationClock } from "@/components/site/contact/station-clock";
import { CopyEmail } from "@/components/site/copy-email";
import { EmailText } from "@/components/site/email-text";
import { StationArt } from "@/components/site/spot-art";
import { daylight } from "@/lib/daylight";
import { getPassBook } from "@/lib/iss";
import { Breadcrumbs, fixedPageMetadata } from "@/lib/seo";
import { home, person, station } from "@/site.config";

export const metadata = fixedPageMetadata("/contact");

// Holds only the letters of the aside below, so other words need a new file
const hand = localFont({
  src: "../../../assets/fonts/Caveat-aside.woff2",
  weight: "600",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["cursive"],
});

const channels = [
  { name: "LinkedIn", href: person.linkedin },
  { name: "GitHub", href: person.github },
  { name: "Instagram", href: person.instagram },
];

const stars = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 211) % 1440,
  y: (i * 97) % 520,
  r: 0.6 + ((i * 7) % 5) * 0.18,
}));

export default async function ContactPage() {
  const book = await getPassBook();
  return (
    <>
      <Breadcrumbs trail={[["Contact", "/contact"]]} />
      <Desk>
        <svg
          className="desk-stars"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMin slice"
          aria-hidden
        >
          {stars.map(({ x, y, r }) => (
            <circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
          ))}
        </svg>
        <div className="wrap desk-grid">
          <div className="desk-intro">
            <p className="label text-muted">{station} · comms desk</p>
            <h1
              id="contact-title"
              className="mt-3 font-display text-[44px] leading-[0.98] font-bold tracking-[-0.03em] md:text-[64px] lg:text-[80px]"
            >
              Open a channel
            </h1>
            <p className="mt-5 max-w-[34em] text-[18px] text-body md:text-[20px]">
              Hiring, or have a project that needs an engineer who&apos;ll own
              it? Tell me what you&apos;re building and where it hurts.
            </p>
            {/* The card with the address is below the form on small screens */}
            <p className="mt-3 lg:hidden">
              <a href={`mailto:${person.email}`} className="text-link">
                {person.email}
              </a>
            </p>
            <p className={`desk-aside ${hand.className}`}>
              <StationArt name="plane" size={44} />I read everything myself.
            </p>
          </div>

          <Scene />

          <div className="sheet desk-sheet">
            <h2 className="sr-only">Send a message</h2>
            <Readout />
            <DeskForm
              sentMessage={
                <>
                  <strong className="label received">
                    Transmission received
                  </strong>
                  I&apos;ll reply from {home.city} within 24h.
                </>
              }
              stamp={
                <span className="received-stamp" aria-hidden>
                  Transmission
                  <br />
                  received
                  <small>{station}</small>
                </span>
              }
            />
            {/* Leaves for the skyline once a message is sent */}
            <svg className="outbound" viewBox="0 0 48 40" aria-hidden>
              <path d="M2 20 46 3 35 37 23 24z" fill="var(--roof)" />
              <path d="M46 3 19 23l1 13 5-9z" fill="#8f3f22" />
              <path d="M46 3 2 20l17 3z" fill="#e58a63" />
            </svg>
          </div>

          <aside className="sheet station-sheet" aria-label="Station">
            <p className="label text-muted">Direct line</p>
            <a
              href={`mailto:${person.email}`}
              className="desk-email mt-2 block font-display leading-[1.1] font-semibold tracking-[-0.025em] decoration-2 underline-offset-8 hover:underline"
            >
              <EmailText />
            </a>
            <div className="mt-5">
              <CopyEmail email={person.email} />
            </div>
            <hr className="my-6 border-line" />
            <StationClock timeZone={home.timeZone} {...daylight()} />
            <NextPass book={book} />
            <p className="label mt-2 text-muted">Usually replies within 24h</p>
            <hr className="my-6 border-line" />
            <h2 className="label text-muted">Elsewhere</h2>
            <ul className="mt-3 space-y-2">
              {channels.map(({ name, href }, i) => (
                <li key={name}>
                  <a href={href} className="channel-link">
                    <span className="label text-muted">
                      CH-{String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-link">{name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </Desk>
    </>
  );
}
