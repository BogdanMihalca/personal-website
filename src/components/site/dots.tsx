import { Fragment, type ReactNode } from "react";

/** Items with an even mid-dot between them, each kept on one line: EN · RO · ES */
export function Dots({ items }: { items: ReactNode[] }) {
  return items.map((item, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <span aria-hidden className="px-[0.28em] text-muted">
          ·
        </span>
      )}
      <span className="whitespace-nowrap">{item}</span>
    </Fragment>
  ));
}
