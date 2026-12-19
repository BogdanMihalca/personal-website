import type { ReactNode } from "react";
import { Arrow } from "./arrow";

interface ChannelProps {
  /** Anchor, e.g. "about" for /#about */
  id: string;
  code: string;
  name: string;
  title: string;
  value: ReactNode;
  children: ReactNode;
}

/** A page section: mono ID on the left, title from column 4, value on the right. */
export function Channel({
  id,
  code,
  name,
  title,
  value,
  children,
}: ChannelProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-4 border-b border-line last:border-b-0"
    >
      <div className="wrap">
        <div
          data-reveal
          className="grid-12 items-end pt-[52px] pb-[18px] md:pt-[72px] md:pb-7"
        >
          <p className="label col-span-3 text-muted">
            {code} · {name}
          </p>
          <h2
            id={`${id}-title`}
            className="col-span-6 text-[38px] leading-none font-semibold tracking-[-0.035em] max-lg:mt-2 md:text-[56px]"
          >
            {title}
          </h2>
          <p className="label col-span-3 text-right text-muted max-lg:hidden">
            {value}
          </p>
        </div>
        {children}
      </div>
    </section>
  );
}

interface RowProps {
  live?: boolean;
  meta: string[];
  title: string;
  text: string;
  tags?: string[];
  link: { href: string; label: string };
  demo: ReactNode;
}

/** Meta in columns 1 to 3, text in 4 to 7, demo in 8 to 12. */
export function Row({ live, meta, title, text, tags, link, demo }: RowProps) {
  return (
    <article
      data-reveal
      className="grid-12 border-t border-line py-[26px] md:py-9"
    >
      <ul className="label col-span-3 flex flex-wrap gap-2.5 text-muted max-lg:mb-3 lg:flex-col">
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
      <div className="col-span-4">
        <h3 className="mb-3 text-[28px] leading-[1.05] font-semibold tracking-[-0.025em] md:text-[34px]">
          {title}
        </h3>
        <p className="mb-3.5 max-w-[60ch] text-body">{text}</p>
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
      </div>
      <div className="col-span-5 max-lg:mt-[18px]">{demo}</div>
    </article>
  );
}
