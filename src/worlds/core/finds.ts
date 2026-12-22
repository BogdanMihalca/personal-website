import { track } from "@/lib/track";
import { keepList } from "./kept-list";

/** The easter eggs a visitor has found, kept in this browser only. */
const finds = keepList("world-finds");
export const foundSoFar = finds.read;
export const foundOnServer = finds.onServer;
export const onFind = finds.listen;

const keyOf = (city: string, egg: string) => `${city}:${egg}`;

/** True when it is a new one */
export function find(city: string, egg: string) {
  const isNew = finds.add(keyOf(city, egg));
  if (isNew) track("secret_found", { city, secret: egg });
  return isNew;
}

export const isFound = (found: string[], city: string, egg: string) =>
  found.includes(keyOf(city, egg));

export const countFound = (
  found: string[],
  { id, easterEggs }: { id: string; easterEggs: { id: string }[] }
) => easterEggs.filter((egg) => isFound(found, id, egg.id)).length;
