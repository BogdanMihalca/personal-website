import "server-only";

import { getPosition } from "suncalc";
import { cache } from "react";
import { home } from "@/site.config";
import {
  epochOf,
  isSunlit,
  parseTle,
  trackSatellite,
  type Tle,
} from "./orbit";
import { prisma } from "./prisma";

const ISS = 25544;
const SOURCE = `https://celestrak.org/NORAD/elements/gp.php?CATNR=${ISS}&FORMAT=TLE`;
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** Used on first boot, in previews and while the database has no orbit yet. */
const bundled: Tle = [
  "1 25544U 98067A   26353.38400512  .00003768  00000+0  74167-4 0  9994",
  "2 25544  51.6317 103.4869 0006919 144.9440 215.2005 15.49923112600465",
];

const queryStored = async () => {
  try {
    return await prisma.orbitData.findUnique({ where: { satelliteId: ISS } });
  } catch {
    // No database, no table yet, or a Prisma client from before this model.
    // The bundled orbit does the job, so this must never break a page.
    return null;
  }
};

const readStored = cache(queryStored);

/** Builds, CI runs and preview deploys use the stored or bundled TLE only. */
function isBuildOrPreview() {
  const {
    NEXT_PHASE,
    VERCEL_ENV,
    NEXT_PUBLIC_VERCEL_ENV,
    CF_PAGES_BRANCH,
    PREVIEW,
    CI,
  } = process.env;
  if (NEXT_PHASE === "phase-production-build") return true;
  if (VERCEL_ENV === "preview" || NEXT_PUBLIC_VERCEL_ENV === "preview") {
    return true;
  }
  if (
    CF_PAGES_BRANCH &&
    CF_PAGES_BRANCH !== "main" &&
    CF_PAGES_BRANCH !== "master"
  ) {
    return true;
  }
  return PREVIEW === "true" || CI === "true";
}

/** The newest orbit we have, or null when it is too old to trust. */
export async function getOrbit({ fresh = false } = {}): Promise<Tle | null> {
  const stored = await (fresh ? queryStored() : readStored());
  const orbits: Tle[] = [bundled];
  if (stored) orbits.push([stored.line1, stored.line2]);
  const newest = orbits.sort((a, b) => +epochOf(b) - +epochOf(a))[0];
  return Date.now() - +epochOf(newest) < 14 * DAY ? newest : null;
}

let inflight: Promise<void> | null = null;

/**
 * Fetches a new orbit when the stored one is older than 6 hours. The database
 * keeps the time of the next try, so all servers together ask CelesTrak once.
 */
export function refreshOrbit(): Promise<void> {
  if (isBuildOrPreview()) return Promise.resolve();
  inflight ??= runRefresh().finally(() => {
    inflight = null;
  });
  return inflight;
}

async function runRefresh() {
  const stored = await queryStored();
  const now = new Date();
  if (stored && stored.nextCheckAt > now) return;

  try {
    await prisma.orbitData.createMany({
      data: {
        satelliteId: ISS,
        line1: bundled[0],
        line2: bundled[1],
        fetchedAt: epochOf(bundled),
        nextCheckAt: now,
      },
      skipDuplicates: true,
    });
    // Whoever moves the time forward does the fetch. If it fails, the next try
    // is in 30 minutes.
    const { count } = await prisma.orbitData.updateMany({
      where: { satelliteId: ISS, nextCheckAt: { lte: now } },
      data: { nextCheckAt: new Date(+now + 30 * MINUTE) },
    });
    if (count === 0) return;

    const response = await fetch(SOURCE, {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const tle = response.ok ? parseTle(await response.text(), ISS) : null;
    if (!tle) throw new Error(`Unusable answer (${response.status})`);

    await prisma.orbitData.update({
      where: { satelliteId: ISS },
      data: {
        line1: tle[0],
        line2: tle[1],
        fetchedAt: now,
        nextCheckAt: new Date(+now + 6 * 60 * MINUTE),
      },
    });
  } catch (error) {
    console.error("Could not refresh the ISS orbit:", error);
  }
}

export interface IssPass {
  start: Date;
  end: Date;
  /** Where to look when it appears, e.g. "south-west" */
  direction: string;
  /** Highest point above the horizon, in degrees */
  maxElevation: number;
  altitudeKm: number;
}

const directions = [
  "north",
  "north-east",
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
];
const radians = Math.PI / 180;
const DAYS_AHEAD = 7;
const STEP = 10_000;

/**
 * Passes one can see from home in the next week: the station is at least 10° up
 * and in sunlight, and the sun is at least 6° below the horizon.
 */
export function findPasses(tle: Tle, from: Date, limit: number): IssPass[] {
  const locate = trackSatellite(tle);
  const passes: IssPass[] = [];
  let current: IssPass | null = null;

  for (let time = +from; time < +from + DAYS_AHEAD * DAY;) {
    const date = new Date(time);
    const at = locate(date);
    if (!at) break;

    // Far below the horizon nothing happens for minutes, so take bigger steps
    if (at.elevation < -15 * radians) {
      time += 2 * MINUTE;
      continue;
    }

    const visible =
      at.elevation >= 10 * radians &&
      getPosition(date, home.lat, home.lon).altitude < -6 &&
      isSunlit(at.position, date);

    if (visible) {
      const elevation = Math.round(at.elevation / radians);
      current ??= {
        start: date,
        end: date,
        direction: directions[Math.round(at.azimuth / (Math.PI / 4)) % 8],
        maxElevation: 0,
        altitudeKm: 0,
      };
      current.end = date;
      if (elevation > current.maxElevation) {
        current.maxElevation = elevation;
        current.altitudeKm = Math.round(at.altitudeKm);
      }
    } else if (current) {
      // Under a minute is a glimpse, not a pass
      if (+current.end - +current.start >= MINUTE) passes.push(current);
      if (passes.length === limit) return passes;
      current = null;
    }
    time += STEP;
  }
  return passes;
}

let hourly: { key: string; passes: IssPass[] } | undefined;

/** The next visible passes, worked out once an hour. Null without orbit data. */
export async function getNextPasses(): Promise<IssPass[] | null> {
  const tle = await getOrbit();
  if (!tle) return null;
  const key = `${tle[0]} ${home.lat},${home.lon} ${Math.floor(Date.now() / (60 * MINUTE))}`;
  if (hourly?.key !== key) {
    hourly = { key, passes: findPasses(tle, new Date(), 4) };
  }
  return hourly.passes.filter(({ end }) => +end > Date.now());
}
