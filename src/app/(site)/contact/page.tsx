import { CopyEmail } from "@/components/site/copy-email";
import { EmailText } from "@/components/site/email-text";
import { MessageForm } from "@/components/site/message-form";
import { PageHeader, Section } from "@/components/site/page-header";
import { Breadcrumbs, fixedPageMetadata } from "@/lib/seo";
import { person } from "@/site.config";

export const metadata = fixedPageMetadata("/contact");

const socials = [
  { name: "LinkedIn", href: person.linkedin },
  { name: "GitHub", href: person.github },
  { name: "Instagram", href: person.instagram },
];

export default function ContactPage() {
  return (
    <>
      <Breadcrumbs trail={[["Contact", "/contact"]]} />
      <PageHeader
        label="Contact"
        title="Open a channel"
        intro="Hiring, or have a project that needs an engineer who'll own it? Tell me what you're building and where it hurts."
      />
      <Section title="Email">
        <a
          href={`mailto:${person.email}`}
          className="block text-[min(10.6vw,56px)] leading-[1.02] font-semibold tracking-[-0.04em] decoration-terracotta decoration-2 underline-offset-8 hover:underline lg:text-[min(4.6vw,56px)]"
        >
          <EmailText />
        </a>
        <div className="mt-7">
          <CopyEmail email={person.email} />
        </div>
      </Section>
      <Section title="Send a message">
        <MessageForm submitLabel="Send message" messageLabel="Message" />
      </Section>
      <Section title="Elsewhere">
        <ul className="flex flex-wrap gap-3">
          {socials.map(({ name, href }) => (
            <li key={name}>
              <a href={href} className="btn">
                {name}
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
