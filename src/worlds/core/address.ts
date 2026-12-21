/**
 * The full-screen world lives at ?city=<id>, so a link can open it and the
 * browser's Back button leaves it without leaving the page.
 */
const KEY = "city";
/** How older links wrote it */
const OLD_PREFIX = "#world/";
const CHANGED = "worldchange";

const cityIn = ({ search, hash }: URL | Location) =>
  hash.startsWith(OLD_PREFIX)
    ? hash.slice(OLD_PREFIX.length)
    : new URLSearchParams(search).get(KEY);

export const worldHref = (city: string) => `/?${KEY}=${city}`;
export const worldCity = () => cityIn(location);
/** The city a link leads to, if it leads into the world */
export const cityOfLink = (link: HTMLAnchorElement) =>
  link.origin === location.origin && link.pathname === "/"
    ? cityIn(new URL(link.href))
    : null;

function addressFor(city: string | null) {
  const query = new URLSearchParams(location.search);
  if (city) query.set(KEY, city);
  else query.delete(KEY);
  const hash = location.hash.startsWith(OLD_PREFIX) ? "" : location.hash;
  return `${location.pathname}${query.size ? `?${query}` : ""}${hash}`;
}

const tell = () => dispatchEvent(new Event(CHANGED));

export function enterWorld(city: string) {
  const now = worldCity();
  if (now === city) return;
  // From city to city the address changes, but Back still leaves the world
  if (now !== null) history.replaceState(history.state, "", addressFor(city));
  // `world` remembers that Back leads to where the visitor came from
  else history.pushState({ world: true }, "", addressFor(city));
  tell();
}

export function leaveWorld() {
  if (worldCity() === null) return;
  if (history.state?.world) return history.back();
  history.replaceState(null, "", addressFor(null));
  tell();
}

export function onWorldChange(listener: () => void) {
  const events = [CHANGED, "popstate", "hashchange"];
  events.forEach((name) => addEventListener(name, listener));
  return () => events.forEach((name) => removeEventListener(name, listener));
}
