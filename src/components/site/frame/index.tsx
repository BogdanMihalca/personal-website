import { Fragment, type CSSProperties, type ReactNode } from "react";
import { picture, small } from "@/lib/picture";
import { categoryColor } from "../spot-art";

interface FrameProps {
  src: string;
  /** Empty for a picture beside a title that already says it all */
  alt: string;
  category?: string | null;
  /** Width by height, such as "16 / 9". The picture is cropped to it. */
  ratio: string;
  sizes: string;
  /** The first picture on the page loads at once */
  eager?: boolean;
  className?: string;
}

interface FigureProps extends FrameProps {
  /** Counts up through the page: FIG. 01, FIG. 02 */
  number: number;
  /** After the number, with dots between */
  facts: (ReactNode | null | undefined)[];
}

const colorOf = (category?: string | null) =>
  ({ "--cat": categoryColor(category ?? "") }) as CSSProperties;

/** The picture itself behind its wash; both frames share it */
function View({ src, alt, ratio, sizes, eager }: FrameProps) {
  const { tiny, ...source } = picture(src, sizes);
  return (
    <span
      className="frame-view"
      style={{
        aspectRatio: ratio,
        backgroundImage: tiny && `url("${tiny}")`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...source}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
      />
    </span>
  );
}

/** A picture on a card: only the frame. A picture that fails takes it along. */
export function Frame({ className = "", ...props }: FrameProps) {
  return (
    <span
      data-frame
      className={`frame ${className}`}
      style={colorOf(props.category)}
    >
      <View {...props} />
    </span>
  );
}

/**
 * A received image: the frame with a caption bar. Its one link opens the whole
 * picture, in the lightbox where scripts run and as a file where they do not.
 */
export function Figure({
  className = "",
  number,
  facts,
  ...props
}: FigureProps) {
  const known = facts.filter(Boolean);
  return (
    <figure
      data-frame
      className={`frame ${className}`}
      style={colorOf(props.category)}
    >
      <View {...props} />
      <figcaption className="frame-bar label">
        <span data-caption>
          Fig. {String(number).padStart(2, "0")}
          {known.map((fact, i) => (
            <Fragment key={i}>
              {" · "}
              <span className={i ? "whitespace-nowrap" : ""}>{fact}</span>
            </Fragment>
          ))}
        </span>
        <a
          href={props.src}
          data-lightbox={small(props.src, 1920)}
          className="frame-open"
        >
          Expand<span className="sr-only"> the image: {props.alt}</span>
        </a>
      </figcaption>
    </figure>
  );
}
