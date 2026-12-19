import Link from "next/link";
import { person } from "@/site.config";
import { Channel } from "../channel";
import { CopyEmail } from "../copy-email";

export function Contact() {
  return (
    <Channel
      id="contact"
      code="CH-05"
      name="Contact"
      title="Open a channel"
      value="Hiring or a project"
    >
      <div data-reveal className="grid-12 pb-14 md:pt-5 md:pb-20">
        <a
          href={`mailto:${person.email}`}
          className="col-span-9 col-start-4 block text-[7vw] lg:text-[min(5.4vw,64px)] leading-none font-semibold tracking-[-0.04em] decoration-2 underline-offset-8 hover:underline"
        >
          {person.email}
        </a>
        <div className="col-span-9 col-start-4 mt-7 flex flex-wrap gap-3">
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
  );
}
