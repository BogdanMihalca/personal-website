/** One pass of the ISS that can be seen from home. Times in milliseconds. */
export interface Pass {
  /**
   * The moment every countdown runs to: from here on it can be seen, at least
   * 10° up, in sunlight, with a dark sky. Not the highest point of the pass.
   */
  start: number;
  end: number;
  /** Where to look when it appears, e.g. "south-west" */
  direction: string;
  /** The highest point above the horizon, in degrees */
  peak: number;
  altitudeKm: number;
}

/** What every part of a page knows about the ISS over home */
export interface PassBook {
  /** When it was worked out. The newest one wins, see use-pass.ts */
  madeAt: number;
  /** The next passes one can see; null without orbit data */
  passes: Pass[] | null;
  /** Every time it is over home in the next day and a half, seen or not */
  overhead: [start: number, end: number, visible: 0 | 1][];
}
