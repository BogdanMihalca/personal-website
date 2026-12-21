import { getImageProps } from "next/image";
import { imageHosts } from "./image-hosts";

/** Hosts that /_next/image may resize. Anything else is shown as it is. */
function canResize(src: string) {
  if (/^\/(?![/\\])/.test(src)) return true;
  try {
    const { protocol, hostname } = new URL(src);
    return protocol === "https:" && imageHosts.includes(hostname);
  } catch {
    return false;
  }
}

/** Only pictures from the web or this site; data: and other schemes are dropped. */
export const isPicture = (src: unknown): src is string =>
  typeof src === "string" && /^(https?:\/\/|\/(?![/\\]))/i.test(src.trim());

/** Minimum width kept in srcSet so card thumbnails never pick the 32px preview. */
const MIN_SRCSET_WIDTH = 256;

/** The size attributes of a picture, and one tiny copy to show while it loads. */
export function picture(src: string, sizes: string, width = 1536) {
  if (!canResize(src)) return { src };
  const { props } = getImageProps({
    src,
    alt: "",
    width,
    height: width,
    sizes,
  });
  const srcSet = props.srcSet
    ?.split(", ")
    .filter((entry) => {
      const match = /\s(\d+)w$/.exec(entry);
      return !match || Number(match[1]) >= MIN_SRCSET_WIDTH;
    })
    .join(", ");
  return {
    src: props.src,
    srcSet: srcSet || props.srcSet,
    sizes,
    tiny: small(src, 32),
  };
}

/** One resized copy. The width has to be one that next/image offers. */
export const small = (src: string, width: 32 | 384 | 640 | 1920) =>
  canResize(src)
    ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`
    : src;
