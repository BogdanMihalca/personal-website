import type { ReactNode } from "react";
import { Arrow } from "./arrow";

interface ChannelProps {
  /** Anchor, e.g. "about" for /#about */
  id: string;
  /** Background tone on the home page, see site.css */
  tone?: string;
  /** The last channel, where the orbit thread ends */
  end?: boolean;
  className?: string;
  children: ReactNode;
}

/** A section of the home page with its piece of the orbit thread. */
export function Channel({ id, tone, end, className, children }: ChannelProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-tone={tone}
      className={className}
    >
      <div className="wrap relative pt-(--chapter) pb-[calc(var(--chapter)*0.55)]">
        <i
          className="thread"
          style={
            end
              ? { bottom: "auto", height: "calc(var(--chapter) + 8px)" }
              : undefined
          }
          aria-hidden
        />
        <i className={`thread-node ${end ? "thread-end" : ""}`} aria-hidden />
        {children}
      </div>
    </section>
  );
}

interface WorkCopyProps {
  live?: boolean;
  meta: string[];
  title: string;
  text?: string;
  /** One short line in the personal voice */
  aside?: string;
  tags?: string[];
  link: { href: string; label: string };
}

/** Everything about a piece of work except its demo. */
export function WorkCopy({
  live,
  meta,
  title,
  text,
  aside,
  tags,
  link,
}: WorkCopyProps) {
  return (
    <>
      <ul className="label mb-3 flex flex-wrap gap-x-4 gap-y-1 text-muted">
        {live && (
          <li className="inline-flex items-center gap-2 pl-[3px] text-ink">
            <i className="dot" />
            Live
          </li>
        )}
        {meta.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3 className="mb-3 text-[28px] leading-[1.05] font-semibold tracking-[-0.025em] md:text-[34px]">
        {title}
      </h3>
      {text && <p className="mb-3.5 max-w-[60ch] text-body">{text}</p>}
      {aside && (
        <p className="voice mb-4 text-[21px] leading-snug text-terracotta-ink">
          {aside}
        </p>
      )}
      {tags && (
        <ul className="mb-4 flex flex-wrap gap-1.5" aria-label="Stack">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-[5px] border border-line bg-surface px-2 py-[3px] text-xs text-muted"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
      <a href={link.href} className="text-link">
        {link.label}
        <Arrow />
        <span className="sr-only">: {title}</span>
      </a>
    </>
  );
}
