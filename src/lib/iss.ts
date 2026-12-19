import "server-only";

export interface IssPass {
  time: string;
  direction: string;
  durationMinutes: number;
  maxElevation: number;
  altitudeKm: number;
  sample?: boolean;
}

/**
 * The next visible pass. Phase 3 replaces this with a real prediction; until
 * then there is no data, and the page says so. ISS_SAMPLE=1 shows a labelled
 * example, used only to review the design.
 */
export function getNextPass(): IssPass | null {
  if (process.env.ISS_SAMPLE !== "1") return null;
  return {
    time: "21:14",
    direction: "south-west",
    durationMinutes: 4,
    maxElevation: 62,
    altitudeKm: 418,
    sample: true,
  };
}
