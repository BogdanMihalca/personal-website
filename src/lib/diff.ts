export interface Change<T> {
  kind: "same" | "gone" | "new";
  items: T[];
}

/** What to take out and put in to get from one list to the other, in order. */
export function diff<T>(
  before: T[],
  after: T[],
  key: (item: T) => string = String,
): Change<T>[] {
  const a = before.map(key);
  const b = after.map(key);
  // common[i][j]: how much a from i and b from j share
  const common = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      common[i][j] =
        a[i] === b[j]
          ? common[i + 1][j + 1] + 1
          : Math.max(common[i + 1][j], common[i][j + 1]);
    }
  }

  const changes: Change<T>[] = [];
  const add = (kind: Change<T>["kind"], item: T) => {
    const last = changes.at(-1);
    if (last?.kind === kind) last.items.push(item);
    else changes.push({ kind, items: [item] });
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      add("same", after[j]);
      i += 1;
      j += 1;
    } else if (
      i < a.length &&
      (j === b.length || common[i + 1][j] >= common[i][j + 1])
    ) {
      add("gone", before[i]);
      i += 1;
    } else {
      add("new", after[j]);
      j += 1;
    }
  }
  return changes;
}

export const words = (text: string): string[] => text.match(/\s+|\S+/g) ?? [];

/** How much of the shorter text is also in the other one, from 0 to 1. */
function likeness(a: string, b: string) {
  const [short, long] = [a, b]
    .map((text) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .sort((x, y) => x.length - y.length);
  const rest = new Set<string>(long);
  return short.length
    ? short.filter((word) => rest.has(word)).length / short.length
    : 0;
}

export interface Reworded {
  before?: string;
  after?: string;
}

/** Puts a paragraph next to its new wording; the others stand alone. */
export function reworded(gone: string[], added: string[]): Reworded[] {
  const result: Reworded[] = [];
  let from = 0;
  for (const before of gone) {
    const at = added.findIndex(
      (after, i) => i >= from && likeness(before, after) >= 0.6,
    );
    if (at < 0) {
      result.push({ before });
      continue;
    }
    result.push(...added.slice(from, at).map((after) => ({ after })));
    result.push({ before, after: added[at] });
    from = at + 1;
  }
  return [...result, ...added.slice(from).map((after) => ({ after }))];
}
