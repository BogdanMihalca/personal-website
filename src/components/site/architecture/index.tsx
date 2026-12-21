import type { ReactNode } from "react";
import type { WorkItem } from "@/content/work";
import { FakeNewsArchitecture } from "./fakenews";
import { PlanFlipArchitecture } from "./planflip";
import { WealthDashArchitecture } from "./wealthdash";

/** Each product draws its own system: no two are put together alike */
const diagrams: Record<string, () => ReactNode> = {
  wealthdash: WealthDashArchitecture,
  planflip: PlanFlipArchitecture,
  "fake-news-detector": FakeNewsArchitecture,
};

/** The diagram of a work item, then what each of its parts does */
export function Architecture({
  slug,
  architecture: { caption, parts },
}: {
  slug: string;
  architecture: NonNullable<WorkItem["architecture"]>;
}) {
  const Diagram = diagrams[slug];
  return (
    <>
      {Diagram && (
        <figure className="arch overflow-hidden rounded-xl border border-line bg-surface">
          <div
            role="img"
            aria-label={`${caption}. Each part is described below.`}
          >
            <Diagram />
          </div>
          <figcaption className="meta border-t border-line px-5 py-2.5 text-muted">
            {caption}
          </figcaption>
        </figure>
      )}
      <dl className="mt-8 grid gap-x-6 gap-y-6 md:grid-cols-2">
        {parts.map(({ name, text }) => (
          <div key={name}>
            <dt className="text-base font-semibold">{name}</dt>
            <dd className="mt-1 text-body">{text}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
