import "server-only";

import { unstable_cache } from "next/cache";
import { parseContent, type ContentNode } from "./content-renderer";

export interface Size {
  width: number;
  height: number;
}

const CLOUDINARY =
  /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

/** Cloudinary knows the size of its pictures. A picture's size never changes. */
const askCloudinary = unstable_cache(
  async (src: string): Promise<Size | null> => {
    const [, base, rest] = src.match(CLOUDINARY) ?? [];
    if (!base) return null;
    // Counts the crops in the address, so this is the size as it is shown
    const parts = rest.split("/");
    const at = parts.findIndex((part) => !/^[a-z]{1,3}_/.test(part));
    const address = base + parts.toSpliced(at, 0, "fl_getinfo").join("/");
    const response = await fetch(address, {
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;
    const { output } = (await response.json()) as { output?: Partial<Size> };
    return output?.width && output.height
      ? { width: output.width, height: output.height }
      : null;
  },
  ["picture-size"]
);

const imagesIn = (node: ContentNode): ContentNode[] => [
  ...(node.type === "image" ? [node] : []),
  ...(node.content ?? []).flatMap(imagesIn),
];

/** The size of every picture in a post that can be found out, by address */
export async function pictureSizes(content: unknown) {
  const doc = parseContent(content);
  const sizes = new Map<string, Size>();
  await Promise.all(
    (doc ? imagesIn(doc) : []).map(async ({ attrs }) => {
      if (typeof attrs?.src !== "string") return;
      const [width, height] = [Number(attrs.width), Number(attrs.height)];
      const size =
        width > 0 && height > 0
          ? { width, height }
          : await askCloudinary(attrs.src).catch(() => null);
      if (size) sizes.set(attrs.src, size);
    })
  );
  return sizes;
}
