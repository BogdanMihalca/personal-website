import { createHash } from "node:crypto";

/** Covers live here. Pictures outside it are never deleted by the site. */
const FOLDER = "BLOG";

interface Account {
  cloud: string;
  key: string;
  secret: string;
}

/** From CLOUDINARY_URL, as Cloudinary writes it: cloudinary://key:secret@cloud */
export function cloudinaryAccount(
  address = process.env.CLOUDINARY_URL,
): Account | null {
  const [, key, secret, cloud] =
    /^cloudinary:\/\/(\w+):([\w-]+)@([\w-]+)$/.exec(address?.trim() ?? "") ??
    [];
  return cloud ? { cloud, key, secret } : null;
}

/** Every cover made for a note carries this tag, also the ones not chosen. */
export const noteTag = (postId: number) => `note-${postId}`;

/** "BLOG/name" of one of our own covers, or null for any other address. */
export function coverId(address: unknown, { cloud }: Account): string | null {
  if (typeof address !== "string") return null;
  const start = `https://res.cloudinary.com/${cloud}/image/upload/`;
  if (!address.startsWith(start)) return null;
  const rest = address.slice(start.length);
  return (
    new RegExp(`^(?:[^?#]+/)?(${FOLDER}/[\\w-]+)\\.\\w+$`).exec(rest)?.[1] ??
    null
  );
}

/**
 * What a browser needs to send one picture straight to Cloudinary. The
 * signature covers every field, so it can't be used for anything else, and
 * Cloudinary refuses it after an hour.
 */
export function signUpload(
  { cloud, key, secret }: Account,
  { name, tag, now = Date.now() }: { name: string; tag?: string; now?: number },
) {
  const signed: Record<string, string> = {
    allowed_formats: "avif,jpg,png,webp",
    public_id: `${FOLDER}/${name}`,
    ...(tag && { tags: tag }),
    timestamp: String(Math.floor(now / 1000)),
  };
  const text = Object.keys(signed)
    .sort()
    .map((field) => `${field}=${signed[field]}`)
    .join("&");
  return {
    address: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    fields: {
      ...signed,
      api_key: key,
      signature: createHash("sha1").update(`${text}${secret}`).digest("hex"),
    },
  };
}

async function admin(
  { cloud, key, secret }: Account,
  path: string,
  method = "GET",
): Promise<unknown> {
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud}/resources/image/${path}`,
    {
      method,
      headers: {
        Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`,
      },
      signal: AbortSignal.timeout(15_000),
    },
  );
  if (!response.ok) throw new Error(`Cloudinary answered ${response.status}`);
  return response.json();
}

/** The covers made for a note, chosen or not. */
export async function coversTagged(account: Account, tag: string) {
  const { resources } = (await admin(
    account,
    `tags/${encodeURIComponent(tag)}?max_results=100`,
  )) as { resources?: { public_id: string }[] };
  return (resources ?? [])
    .map(({ public_id }) => public_id)
    .filter((id) => id.startsWith(`${FOLDER}/`));
}

export async function deleteCovers(account: Account, ids: string[]) {
  // Cloudinary takes at most 100 in one call
  for (let i = 0; i < ids.length; i += 100) {
    const query = new URLSearchParams(
      ids.slice(i, i + 100).map((id) => ["public_ids[]", id]),
    );
    query.set("invalidate", "true");
    await admin(account, `upload?${query}`, "DELETE");
  }
}
