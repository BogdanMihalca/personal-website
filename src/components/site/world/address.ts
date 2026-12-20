/**
 * The full-screen world lives at #world/<city>, so a link can open it and the
 * browser's Back button leaves it without leaving the page.
 */
const PREFIX = "#world/";
const CHANGED = "worldchange";

export const worldCity = () =>
  location.hash.startsWith(PREFIX) ? location.hash.slice(PREFIX.length) : null;

const tell = () => dispatchEvent(new Event(CHANGED));

export function enterWorld(city: string) {
  const now = worldCity();
  if (now === city) return;
  // From city to city the address changes, but Back still leaves the world
  if (now !== null) history.replaceState(history.state, "", PREFIX + city);
  // `world` remembers that Back leads to where the visitor came from
  else history.pushState({ world: true }, "", PREFIX + city);
  tell();
}

export function leaveWorld() {
  if (worldCity() === null) return;
  if (history.state?.world) return history.back();
  history.replaceState(null, "", location.pathname + location.search);
  tell();
}

export function onWorldChange(listener: () => void) {
  const events = [CHANGED, "popstate", "hashchange"];
  events.forEach((name) => addEventListener(name, listener));
  return () => events.forEach((name) => removeEventListener(name, listener));
}
