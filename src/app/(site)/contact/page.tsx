import { getTimes } from "suncalc";
import { Dish } from "@/components/site/contact/dish";
import { DeskForm } from "@/components/site/contact/desk-form";
import { StationClock } from "@/components/site/contact/station-clock";
import { TypingSignal } from "@/components/site/contact/typing-signal";
import { CopyEmail } from "@/components/site/copy-email";
import { EmailText } from "@/components/site/email-text";
import { Breadcrumbs, fixedPageMetadata } from "@/lib/seo";
import { home, person, station } from "@/site.config";

export const metadata = fixedPageMetadata("/contact");

const channels = [
  { name: "LinkedIn", href: person.linkedin },
  { name: "GitHub", href: person.github },
  { name: "Instagram", href: person.instagram },
];

/** Hours of the day in the station's time zone, like 17.4 */
const hourOf = (time: Date) => {
  const [hours, minutes] = new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(time)
    .split(":")
    .map(Number);
  return hours + minutes / 60;
};

/** Sunrise and sunset there today; a plain 7 to 19 where the sun never sets */
function daylight() {
  const { sunrise, sunset } = getTimes(new Date(), home.lat, home.lon);
  const valid = (time: Date | null): time is Date =>
    !!time && !Number.isNaN(time.getTime());
  return valid(sunrise) && valid(sunset)
    ? { sunrise: hourOf(sunrise), sunset: hourOf(sunset) }
    : { sunrise: 7, sunset: 19 };
}

/** Faint stars and the contour lines of a chart, behind the desk */
function NightChart() {
  const stars = Array.from({ length: 46 }, (_, i) => ({
    x: (i * 211) % 1440,
    y: (i * 97) % 520,
    r: 0.6 + ((i * 7) % 5) * 0.18,
  }));
  return (
    <svg
      className="desk-chart"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden
    >
      <g fill="#eae7de" opacity="0.5">
        {stars.map(({ x, y, r }) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      <g fill="none" stroke="#eae7de" opacity="0.05" strokeWidth="1.2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            d={`M-20 ${560 + i * 46}C260 ${500 + i * 40} 420 ${640 + i * 34} 720 ${590 + i * 42}S1180 ${520 + i * 48} 1460 ${580 + i * 40}`}
          />
        ))}
      </g>
    </svg>
  );
}

export default function ContactPage() {
  return (
    <>
      <Breadcrumbs trail={[["Contact", "/contact"]]} />
      <section className="dusk comms" aria-labelledby="contact-title">
        <NightChart />
        <div className="wrap relative pt-[clamp(40px,7vw,96px)] pb-10">
          <p className="label text-muted">{station} · comms desk</p>
          <h1
            id="contact-title"
            className="mt-3 font-display text-[44px] leading-[0.98] font-bold tracking-[-0.03em] md:text-[64px] lg:text-[80px]"
          >
            Open a channel
          </h1>
          <p className="mt-5 max-w-[34em] text-[18px] text-body md:text-[20px]">
            Hiring, or have a project that needs an engineer who&apos;ll own it?
            Tell me what you&apos;re building and where it hurts.
          </p>

          <TypingSignal>
            <div className="desk-panel">
              <h2 className="sr-only">Send a message</h2>
              <DeskForm
                sentMessage={`Transmission received — I'll reply from ${home.city} within 24h.`}
              />
            </div>

            <aside className="desk-panel station" aria-label="Station">
              <p className="label text-muted">Direct line</p>
              <a
                href={`mailto:${person.email}`}
                className="mt-2 block font-display text-[clamp(24px,7.4vw,40px)] leading-[1.06] font-semibold tracking-[-0.02em] break-words decoration-2 underline-offset-8 hover:underline lg:text-[clamp(26px,2.6vw,40px)]"
              >
                <EmailText />
              </a>
              <div className="mt-5">
                <CopyEmail email={person.email} />
              </div>
              <hr className="my-6 border-line" />
              <StationClock timeZone={home.timeZone} {...daylight()} />
              <p className="label mt-4 text-muted">
                Usually replies within 24h
              </p>
              <div className="mt-6 flex justify-end">
                <Dish />
              </div>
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
          </TypingSignal>
        </div>
      </section>
    </>
  );
}
