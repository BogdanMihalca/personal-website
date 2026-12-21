/** The easter eggs a visitor has found, kept in this browser only. */
const KEY = "world-finds";
const listeners = new Set<() => void>();
let current: string[] | undefined;

export function foundSoFar(): string[] {
  if (current) return current;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    current = Array.isArray(saved)
      ? saved.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    current = []; // storage is blocked
  }
  return current;
}

const none: string[] = [];
export const foundOnServer = () => none;

const keyOf = (city: string, egg: string) => `${city}:${egg}`;

/** True when it is a new one */
export function find(city: string, egg: string) {
  const found = foundSoFar();
  const key = keyOf(city, egg);
  if (found.includes(key)) return false;
  current = [...found, key];
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // counts for this visit only
  }
  listeners.forEach((listener) => listener());
  return true;
}

export const isFound = (found: string[], city: string, egg: string) =>
  found.includes(keyOf(city, egg));

export const countFound = (
  found: string[],
  { id, easterEggs }: { id: string; easterEggs: { id: string }[] }
) => easterEggs.filter((egg) => isFound(found, id, egg.id)).length;

export function onFind(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
