/** The questions a visitor has answered right, kept in this browser only. */
const KEY = "world-quizzes";
const listeners = new Set<() => void>();
let current: string[] | undefined;

export function solvedSoFar(): string[] {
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
export const solvedOnServer = () => none;

export function solve(quiz: string) {
  const solved = solvedSoFar();
  if (solved.includes(quiz)) return;
  current = [...solved, quiz];
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // counts for this visit only
  }
  listeners.forEach((listener) => listener());
}

export function onSolve(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
