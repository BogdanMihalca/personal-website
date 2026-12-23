/** For JSON that a language model wrote: nothing in it is certain. */
export type Loose = Record<string, unknown>;

export const object = (value: unknown): Loose =>
  value && typeof value === "object" ? (value as Loose) : {};
export const list = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : [];
export const text = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";
