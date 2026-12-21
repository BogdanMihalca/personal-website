import { keepList } from "./kept-list";
import type { Clue } from "./types";

/** Clues in one round of "Find it" */
export const ROUND = 5;

/** The scores a visitor has reached, as "city:score", in this browser only. */
const scores = keepList("world-hunts");
export const scoresSoFar = scores.read;
export const scoresOnServer = scores.onServer;
export const onScore = scores.listen;
export const keepScore = (city: string, score: number) =>
  scores.add(`${city}:${score}`);

/** The best score of a city, or null before the first round */
export function bestOf(all: string[], city: string) {
  const own = all
    .filter((item) => item.startsWith(`${city}:`))
    .map((item) => Number(item.slice(city.length + 1)));
  return own.length ? Math.max(...own) : null;
}

/** A few clues in any order */
export function drawRound(clues: Clue[]) {
  const left = [...clues];
  return Array.from(
    { length: Math.min(ROUND, left.length) },
    () => left.splice(Math.floor(Math.random() * left.length), 1)[0]
  );
}
