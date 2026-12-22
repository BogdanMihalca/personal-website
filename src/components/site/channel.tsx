import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "./arrow";
import { Horizon, type HorizonShape } from "./horizon";
import { WorkArt } from "./spot-art";

interface ChannelProps {
  /** Anchor, e.g. "about" for /#about */
  id: string;
  /** Background tint on the home page, see site.css */
  tone?: string;
  /** Shown on the orbit thread, e.g. "CH-01" */
  channel: string;
  /** The hills between this section and the one above */
  horizon?: HorizonShape;
  /** The last channel, where the orbit thread ends */
  end?: boolean;
  className?: string;
  children: ReactNode;
}

/** A section of the home page with its piece of the orbit thread. */
export function Channel({
  id,
  tone,
  channel,
  horizon,
  end,
  className,
  children,
}: ChannelProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-tone={tone}
      className={className}
    >
      {horizon && <Horizon shape={horizon} />}
      <div className="wrap relative pt-(--chapter) pb-[calc(var(--chapter)*0.5+5.4vw)]">
        <i
          className="thread"
          style={
            end
              ? { bottom: "auto", height: "calc(var(--chapter) + 8px)" }
              : undefined
          }
          aria-hidden
        />
        <i
          className={`thread-node ${end ? "thread-end" : ""}`}
          data-channel={channel}
          aria-hidden
        />
        {children}
      </div>
    </section>
  );
}

interface WorkCopyProps {
  slug: string;
  live?: boolean;
  meta: string[];
  /** What is still missing, said plainly */
  status?: string;
  title: string;
  text?: string;
  /** One short personal line */
  aside?: string;
  tags?: string[];
  link: { href: string; label: string };
}

/** Everything about a piece of work except its demo. */
export function WorkCopy({
  slug,
  live,
  meta,
  status,
  title,
  text,
  aside,
  tags,
  link,
}: WorkCopyProps) {
  return (
    <>
      <div className="mb-3 flex items-center gap-4">
        <WorkArt slug={slug} />
        <div>
          <h3 className="text-[30px] leading-[1.05] font-medium tracking-[-0.02em] md:text-[36px]">
            {title}
          </h3>
          <ul className="meta dotted mt-1.5 text-muted">
            {live && (
              <li className="pl-[3px] text-ink">
                <i className="dot mr-2" />
                Live
              </li>
            )}
            {meta.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      {text && <p className="mb-3.5 max-w-[58ch] text-body">{text}</p>}
      {aside && (
        <p className="aside mb-4 max-w-[58ch]">{aside}</p>
      )}
      {tags && (
        <ul className="meta dotted mb-4 text-muted" aria-label="Stack">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
      {status && <p className="label mb-3 text-muted">{status}</p>}
      <Link href={link.href} prefetch={false} className="text-link">
        {link.label}
        <Arrow />
        <span className="sr-only">: {title}</span>
      </Link>
    </>
  );
}
