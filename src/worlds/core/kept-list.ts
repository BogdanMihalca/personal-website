/** A list of words this browser remembers, such as what was found. */
export function keepList(key: string) {
  const listeners = new Set<() => void>();
  const none: string[] = [];
  let current: string[] | undefined;

  function read(): string[] {
    if (current) return current;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      current = Array.isArray(saved)
        ? saved.filter((item): item is string => typeof item === "string")
        : [];
    } catch {
      current = []; // storage is blocked
    }
    return current;
  }

  return {
    read,
    onServer: () => none,
    /** True when it is a new one */
    add(item: string) {
      const all = read();
      if (all.includes(item)) return false;
      current = [...all, item];
      try {
        localStorage.setItem(key, JSON.stringify(current));
      } catch {
        // counts for this visit only
      }
      listeners.forEach((listener) => listener());
      return true;
    },
    listen(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
