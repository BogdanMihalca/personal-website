import Link from "next/link";

import { person } from "@/site.config";
import { Channel } from "../channel";
import { CopyEmail } from "../copy-email";
import { EmailText } from "../email-text";

/** One ridge into the sky of Contact, which the footer goes on with */
const ridge =
  "M0 60C220 26 380 32 580 52S940 78 1120 56 1340 36 1440 50V101H0Z";

export function Contact() {
  return (
    <>
      <div className="nightfall" aria-hidden>
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d={ridge} fill="var(--sky-page)" />
        </svg>
        <div className="wrap relative h-full">
          <i className="thread" />
        </div>
      </div>
      <Channel id="contact" channel="CH-05" end className="dusk sky">
        <div data-reveal>
          <h2
            id="contact-title"
            className="text-[28px] leading-none font-semibold tracking-[-0.02em] text-body md:text-[36px]"
          >
            <span className="rise">Open a channel</span>
          </h2>
          <a
            href={`mailto:${person.email}`}
            className="mt-6 block font-display text-[min(10.6vw,64px)] leading-[1.02] font-semibold tracking-[-0.022em] decoration-roof decoration-2 underline-offset-8 hover:underline md:text-[6.8vw] lg:mt-8 lg:text-[min(6.8vw,93px)]"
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
    </>
  );
}
