/**
 * What the footer's city wears, by the date at the station. The season changes
 * its trees and what moves in the air; the occasions come on top of it.
 * The drawings are in src/scenes/season-art.tsx.
 */
export type Season = "spring" | "summer" | "autumn" | "winter";
export type Occasion =
  "lights" | "rose" | "umbrellas" | "pumpkins" | "fireworks";

interface Span<Id> {
  id: Id;
  /** Month and day; both days count */
  from: string;
  to: string;
  /** Only in this city; elsewhere it would make no sense */
  city?: string;
}

/** The rest of the year is winter */
const seasons: Span<Season>[] = [
  { id: "spring", from: "03-20", to: "06-20" },
  { id: "summer", from: "06-21", to: "09-21" },
  { id: "autumn", from: "09-22", to: "12-20" },
];

const occasions: Span<Occasion>[] = [
  // Until the Three Kings
  { id: "lights", from: "12-01", to: "12-31" },
  { id: "lights", from: "01-01", to: "01-06" },
  { id: "fireworks", from: "12-31", to: "12-31" },
  { id: "fireworks", from: "01-01", to: "01-01" },
  // Sant Jordi, Sant Joan and La Mercè
  { id: "rose", from: "04-23", to: "04-23", city: "barcelona" },
  { id: "fireworks", from: "06-23", to: "06-24", city: "barcelona" },
  { id: "fireworks", from: "09-24", to: "09-24", city: "barcelona" },
  { id: "umbrellas", from: "06-21", to: "09-15" },
  { id: "pumpkins", from: "10-25", to: "11-01" },
];

export interface Dress {
  season: Season;
  occasions: Occasion[];
}

export function dressFor(date: Date, timeZone: string, city: string): Dress {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (name: string) => parts.find(({ type }) => type === name)?.value;
  const day = `${part("month")}-${part("day")}`;
  const now = (span: Span<string>) =>
    day >= span.from && day <= span.to && (!span.city || span.city === city);
  return {
    season: seasons.find(now)?.id ?? "winter",
    occasions: occasions.filter(now).map(({ id }) => id),
  };
}
