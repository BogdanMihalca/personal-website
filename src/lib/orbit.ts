import {
  degreesLat,
  degreesLong,
  degreesToRadians,
  ecfToEci,
  eciToEcf,
  ecfToLookAngles,
  eciToGeodetic,
  geodeticToEcf,
  gstime,
  jday,
  propagate,
  sunPos,
  twoline2satrec,
} from "satellite.js";
import { home } from "@/site.config";
import { EARTH_RADIUS_KM } from "./distance";

// Orbit maths for the server and the browser. No data access here.

export type Tle = [line1: string, line2: string];

interface Vector {
  x: number;
  y: number;
  z: number;
}

const dot = (a: Vector, b: Vector) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: Vector, b: Vector): Vector => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

/** Returns a function that says where the satellite is at a given time. */
export function trackSatellite(
  tle: Tle,
  place: { lat: number; lon: number } = home
) {
  const satellite = twoline2satrec(...tle);
  const site = {
    latitude: degreesToRadians(place.lat),
    longitude: degreesToRadians(place.lon),
    height: 0,
  };
  const siteEcf = geodeticToEcf(site);

  return (date: Date) => {
    const state = propagate(satellite, date);
    if (!state) return null; // the orbit has decayed
    const { position, velocity } = state;
    const sidereal = gstime(date);
    const ground = eciToGeodetic(position, sidereal);
    const look = ecfToLookAngles(site, eciToEcf(position, sidereal));

    // How far along its lap, measured from the point closest to home:
    // -PI to 0 while approaching, 0 to PI while leaving
    const homeEci = ecfToEci(siteEcf, sidereal);
    const normal = cross(position, velocity);
    const ahead = cross(normal, position);
    const lap = -Math.atan2(
      dot(homeEci, ahead) / Math.sqrt(dot(ahead, ahead)),
      dot(homeEci, position) / Math.sqrt(dot(position, position))
    );

    return {
      position,
      lat: degreesLat(ground.latitude),
      lon: degreesLong(ground.longitude),
      altitudeKm: ground.height,
      elevation: look.elevation,
      azimuth: look.azimuth,
      /** Straight from home, through the Earth if need be */
      rangeKm: look.rangeSat,
      speedKmh: Math.sqrt(dot(velocity, velocity)) * 3600,
      lap,
    };
  };
}

/** False while the satellite is in the Earth's shadow, where nobody sees it. */
export function isSunlit(position: Vector, date: Date) {
  const { rsun } = sunPos(jday(date));
  const sun = { x: rsun[0], y: rsun[1], z: rsun[2] };
  const towardsSun = dot(position, sun) / Math.sqrt(dot(sun, sun));
  const offAxis = Math.sqrt(
    Math.max(0, dot(position, position) - towardsSun ** 2)
  );
  return towardsSun > 0 || offAxis > EARTH_RADIUS_KM;
}

/** When the orbit data was measured. Predictions fade within two weeks. */
export function epochOf([line1]: Tle): Date {
  const yy = Number(line1.slice(18, 20));
  const year = (yy >= 57 ? 1900 : 2000) + yy;
  const day = Number(line1.slice(20, 32));
  return new Date(Date.UTC(year, 0, 1) + (day - 1) * 86_400_000);
}

const hasValidChecksum = (line: string) => {
  const sum = [...line.slice(0, 68)].reduce(
    (total, char) => total + (char === "-" ? 1 : Number(char) || 0),
    0
  );
  return line.length === 69 && sum % 10 === Number(line[68]);
};

/** Reads a TLE file. Null unless it is complete and about this satellite. */
export function parseTle(text: string, satelliteId: number): Tle | null {
  const lines = text.split(/\r?\n/).map((line) => line.trimEnd());
  const line1 = lines.find((line) => line.startsWith(`1 ${satelliteId}`));
  const line2 = lines.find((line) => line.startsWith(`2 ${satelliteId}`));
  if (!line1 || !line2) return null;
  return [line1, line2].every(hasValidChecksum) ? [line1, line2] : null;
}
