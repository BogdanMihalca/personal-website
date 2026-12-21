import { keepList } from "./kept-list";
import type { CityConfig } from "./types";

/** The questions a visitor has answered right, kept in this browser only. */
const solved = keepList("world-quizzes");
export const solvedSoFar = solved.read;
export const solvedOnServer = solved.onServer;
export const onSolve = solved.listen;
export const solve = solved.add;

export const quizKey = (city: string, pin: string) => `${city}:${pin}`;

/** How many questions a city asks, and how many of them are answered */
export function countSolved(all: string[], { id, pins }: CityConfig) {
  const quizzes = pins.filter(({ quiz }) => quiz);
  return {
    done: quizzes.filter((pin) => all.includes(quizKey(id, pin.id))).length,
    total: quizzes.length,
  };
}
