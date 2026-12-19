import { Fragment } from "react";

interface ArchitectureDiagramProps {
  caption: string;
  layers: string[][];
}

/** Boxes in rows, top to bottom. HTML rather than SVG, so text stays readable on phones. */
export function ArchitectureDiagram({
  caption,
  layers,
}: ArchitectureDiagramProps) {
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-surface">
      <ol className="px-4 py-6 md:px-8 md:py-9">
        {layers.map((boxes, i) => (
          <Fragment key={boxes.join()}>
            {i > 0 && (
              <li aria-hidden className="mx-auto h-6 w-px bg-muted md:h-8" />
            )}
            <li>
              <ul
                className={`flex flex-col gap-2 md:flex-row md:justify-center md:gap-3 ${
                  boxes.length > 1
                    ? "rounded-[10px] border border-dashed border-line p-2 md:p-3"
                    : ""
                }`}
              >
                {boxes.map((box) => (
                  <li
                    key={box}
                    className={`rounded-lg border bg-page px-4 py-3 text-center text-[15px] leading-tight ${
                      boxes.length > 1
                        ? "border-line md:flex-1"
                        : "border-ink font-semibold md:mx-auto md:px-8"
                    }`}
                  >
                    {box}
                  </li>
                ))}
              </ul>
            </li>
          </Fragment>
        ))}
      </ol>
      <figcaption className="label border-t border-line px-5 py-2.5 text-muted">
        {caption}
      </figcaption>
    </figure>
  );
}
