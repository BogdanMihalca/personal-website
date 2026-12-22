import type { ReactNode } from "react";
import { ClayModel } from "./clay";
import { Horizon, type HorizonShape } from "./horizon";
import type { ModelName } from "./clay/models";

/** The tint a page opens on; the same chapters as the home page */
type BandTone = "sky" | "about" | "notes";

interface PageHeaderProps {
  /** The page's tint, sky by default */
  tone?: BandTone;
  /** A line over the title; the header then lines up with a note's text */
  eyebrow?: ReactNode;
  /** A drawing in the left margin */
  art?: ReactNode;
  /** A small 3D model that stands on the ridge, on the right */
  model?: ModelName;
  title: string;
  intro?: ReactNode;
  /** Long titles, such as a note's, use the smaller size */
  small?: boolean;
  /** Leaves room for a picture that reaches up into the band */
  overlap?: boolean;
  children?: ReactNode;
}

/** The top of every page except home. Holds the page's only h1. */
export function PageHeader({
  tone = "sky",
  eyebrow,
  art,
  model,
  title,
  intro,
  small,
  overlap,
  children,
}: PageHeaderProps) {
  return (
    <div
      className="page-band"
      data-band={tone}
      data-overlap={overlap || undefined}
      data-model={model}
    >
      <div className="wrap grid-12 relative items-end pt-9 pb-[calc(var(--hills)+32px)] md:pt-16 md:pb-[calc(var(--hills)+44px)]">
        {art && (
          <div className="small-art col-span-3 max-lg:mb-5 lg:self-start">
            {art}
          </div>
        )}
        <div
          className={
            eyebrow
              ? "col-span-9 col-start-4"
              : art || model
                ? "col-span-9"
                : "col-span-10"
          }
        >
          {eyebrow}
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
        {model && <ClayModel name={model} />}
      </div>
      {/* One ridge in the colour of the page below */}
      <svg
        className="band-ridge"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0 62C190 38 330 36 520 52S820 76 1010 52 1300 26 1440 44V101H0Z" />
      </svg>
    </div>
  );
}

interface SectionProps {
  title: string;
  note?: string;
  /** Hills in the section's own colour along its top, as between chapters */
  horizon?: HorizonShape;
  children: ReactNode;
}

/** A part of a page: small heading in columns 1 to 3, content from column 4. */
export function Section({ title, note, horizon, children }: SectionProps) {
  return (
    <section>
      {horizon && <Horizon shape={horizon} />}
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
