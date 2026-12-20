import Link from "next/link";
import { person } from "@/site.config";
import { Channel } from "../channel";
import { CopyEmail } from "../copy-email";
import { EmailText } from "../email-text";

export function Contact() {
  return (
    <>
      <div className="nightfall" aria-hidden>
        <div className="wrap relative h-full">
          <i className="thread" />
        </div>
      </div>
      <Channel id="contact" end className="dusk">
        <div data-reveal>
          <p className="label text-muted">CH-05 · Contact</p>
          <h2
            id="contact-title"
            className="mt-3 text-[26px] leading-none font-semibold tracking-[-0.025em] md:text-[32px]"
          >
            <span className="rise">Open a channel</span>
          </h2>
          <a
            href={`mailto:${person.email}`}
            className="mt-9 block text-[min(10.6vw,64px)] leading-[1.02] font-semibold tracking-[-0.045em] decoration-terracotta decoration-2 underline-offset-8 hover:underline md:text-[7vw] lg:mt-14 lg:text-[min(7vw,96px)]"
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
