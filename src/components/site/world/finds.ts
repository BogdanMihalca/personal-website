/** The little things a visitor has discovered, kept in this browser only. */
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

export function find(id: string) {
  const found = foundSoFar();
  if (found.includes(id)) return;
  current = [...found, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // counts for this visit only
  }
  listeners.forEach((listener) => listener());
}

export function onFind(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
