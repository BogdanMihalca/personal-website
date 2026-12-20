import Link from "next/link";
import { Skyline } from "@/scenes/skyline";
import { home, person } from "@/site.config";
import { Channel } from "../channel";
import { CopyEmail } from "../copy-email";
import { EmailText } from "../email-text";

/** Ridge after ridge into the night: colour and outline */
const hills: [string, string][] = [
  [
    "light-dark(#e9cdb9, #122a3b)",
    "M0 96C140 60 240 34 380 48S610 118 760 104 980 34 1120 30 1330 62 1440 84V330H0Z",
  ],
  [
    "light-dark(#b99a9c, #0f2535)",
    "M0 150C160 122 260 138 420 150S690 180 860 150 1100 92 1230 104 1390 140 1440 146V330H0Z",
  ],
  [
    "light-dark(#5a627c, #0b1d2c)",
    "M0 196C130 204 300 168 470 184S760 238 930 216 1230 168 1440 204V330H0Z",
  ],
  [
    "var(--night)",
    "M0 262C220 226 380 232 580 256S940 284 1120 260 1340 240 1440 258V330H0Z",
  ],
];

export function Contact() {
  return (
    <>
      <div className="nightfall" aria-hidden>
        <svg viewBox="0 0 1440 330" preserveAspectRatio="none">
          {hills.map(([color, d]) => (
            <path key={color} d={d} fill={color} />
          ))}
        </svg>
        <div className="wrap relative h-full">
          <i className="thread" />
        </div>
      </div>
      <Channel id="contact" channel="CH-05" end className="dusk">
        <div data-reveal>
          <h2
            id="contact-title"
            className="text-[28px] leading-none font-semibold tracking-[-0.02em] text-body md:text-[36px]"
          >
            <span className="rise">Open a channel</span>
          </h2>
          <a
            href={`mailto:${person.email}`}
            className="mt-6 block font-display text-[min(10.6vw,64px)] leading-[1.02] font-bold tracking-[-0.022em] decoration-roof decoration-2 underline-offset-8 hover:underline md:text-[7vw] lg:mt-8 lg:text-[min(7vw,96px)]"
          >
            <EmailText />
          </a>
          <div className="mt-9 flex flex-wrap gap-3 lg:mt-12">
            <CopyEmail email={person.email} />
            <Link prefetch={false} href="/contact" className="btn">
              Send a message
            </Link>
            <a href={person.linkedin} className="btn">
              LinkedIn
            </a>
            <a href={person.github} className="btn">
              GitHub
            </a>
          </div>
        </div>
      </Channel>
      {home.scene.pack && (
        <div className="dusk">
          <Skyline city={home.scene.pack} />
        </div>
      )}
    </>
  );
}
