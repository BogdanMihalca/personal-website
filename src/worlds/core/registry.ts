import { distanceKm } from "../../lib/distance";
import { bali } from "../cities/bali/config";
import { bangkok } from "../cities/bangkok/config";
import { barcelona } from "../cities/barcelona/config";
import { oradea } from "../cities/oradea/config";
import type { CityConfig, CityScene } from "./types";

/**
 * Every city of the journey, in life order. To add one: a folder in cities/ with
 * config.ts and scene.ts, a line here and one in `scenes`. With the status
 * "coming-soon" and no scene it only shows in the passport.
 */
export const cities: CityConfig[] = [oradea, barcelona, bangkok, bali];

/** The heavy half of a city loads when somebody goes there */
const scenes: Record<string, () => Promise<CityScene>> = {
  barcelona: () =>
    import("../cities/barcelona/scene").then((city) => city.barcelona),
  oradea: () => import("../cities/oradea/scene").then((city) => city.oradea),
  bangkok: () => import("../cities/bangkok/scene").then((city) => city.bangkok),
  bali: () => import("../cities/bali/scene").then((city) => city.bali),
};

export const findCity = (id: string | null) =>
  cities.find((city) => city.id === id);

/** As the plane flies between two of them */
export const kmBetween = (a: CityConfig, b: CityConfig) =>
  distanceKm(
    { lat: a.coordinates.lat, lon: a.coordinates.lng },
    { lat: b.coordinates.lat, lon: b.coordinates.lng }
  );

export const isReady = ({ id, status }: CityConfig) =>
  status === "ready" && id in scenes;

/** Without a scene of its own, a city gets the generic one. */
export const loadScene = (id: string | null): Promise<CityScene> =>
  (id && scenes[id]?.()) ||
  import("../cities/generic").then((city) => city.generic);
