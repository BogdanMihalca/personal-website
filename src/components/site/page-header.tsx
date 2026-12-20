import type { ReactNode } from "react";

interface PageHeaderProps {
  /** A drawing in the left margin */
  art?: ReactNode;
  title: string;
  intro?: ReactNode;
  /** Long titles, such as a note's, use the smaller size */
  small?: boolean;
  children?: ReactNode;
}

/** The top of every page except home. Holds the page's only h1. */
export function PageHeader({
  art,
  title,
  intro,
  small,
  children,
}: PageHeaderProps) {
  return (
    <div>
      <div className="wrap grid-12 items-end pt-9 pb-6 md:pt-16 md:pb-8">
        {art && (
          <div className="small-art col-span-3 max-lg:mb-5 lg:self-start">
            {art}
          </div>
        )}
        <div className={art ? "col-span-9" : "col-span-10"}>
          <h1
            className={
              small
                ? "text-[38px] leading-[1.03] font-semibold tracking-[-0.02em] text-balance [overflow-wrap:anywhere] md:text-[58px]"
                : "text-[54px] leading-[0.94] font-bold tracking-[-0.024em] md:text-[96px]"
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
    <section>
      <div data-reveal className="wrap grid-12 py-9 md:py-14">
        <div className="col-span-3 max-lg:mb-5">
          <h2 className="text-[24px] leading-tight font-semibold tracking-[-0.015em]">
            {title}
          </h2>
          {note && <p className="meta mt-2 text-muted">{note}</p>}
        </div>
        <div className="col-span-9">{children}</div>
      </div>
    </section>
  );
}
