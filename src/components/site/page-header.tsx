import type { ReactNode } from "react";

interface PageHeaderProps {
  label: string;
  title: string;
  intro?: ReactNode;
  value?: ReactNode;
  /** Long titles, such as a note's, use the smaller size */
  small?: boolean;
  children?: ReactNode;
}

/** The top of every page except home. Holds the page's only h1. */
export function PageHeader({
  label,
  title,
  intro,
  value,
  small,
  children,
}: PageHeaderProps) {
  return (
    <div className="border-b border-line">
      <div className="wrap grid-12 items-end pt-9 pb-8 md:pt-16 md:pb-12">
        <p className="label col-span-3 text-muted max-lg:mb-4 lg:self-start lg:pt-3">
          {label}
        </p>
        <div className={small ? "col-span-8" : "col-span-7"}>
          <h1
            className={
              small
                ? "text-[38px] leading-[1.02] font-semibold tracking-[-0.035em] text-balance [overflow-wrap:anywhere] md:text-[56px]"
                : "text-[50px] leading-[0.95] font-semibold tracking-[-0.04em] md:text-[88px]"
            }
          >
            {title}
          </h1>
          {intro && (
            <p className="mt-5 max-w-[36em] text-lg leading-[1.45] text-body md:text-[22px]">
              {intro}
            </p>
          )}
          {children}
        </div>
        {value && (
          <p className="label col-span-2 text-right text-muted max-lg:hidden">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

interface SectionProps {
  title: string;
  note?: string;
  children: ReactNode;
}

/** A part of a page: small heading in columns 1 to 3, content from column 4. */
export function Section({ title, note, children }: SectionProps) {
  return (
    <section className="border-b border-line last:border-b-0">
      <div data-reveal className="wrap grid-12 py-9 md:py-14">
        <div className="col-span-3 max-lg:mb-5">
          <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.02em]">
            {title}
          </h2>
          {note && <p className="label mt-2 text-muted">{note}</p>}
        </div>
        <div className="col-span-9">{children}</div>
      </div>
    </section>
  );
}
