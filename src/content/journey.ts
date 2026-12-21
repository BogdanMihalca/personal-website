import { cities, isReady } from "@/worlds/core/registry";
import type { WorldPin } from "@/worlds/core/types";
import { home } from "@/site.config";

/**
 * The cities of the journey as the pages outside the 3D world need them. They
 * come from the city configs in src/worlds/cities: change them there.
 */
export interface Stop {
  id: string;
  city: string;
  lat: number;
  lon: number;
  timeZone: string;
  photos: WorldPin[];
}

export const journey: Stop[] = cities.map(
  ({ id, name, coordinates, timezone, pins }) => ({
    id,
    city: name,
    lat: coordinates.lat,
    lon: coordinates.lng,
    timeZone: timezone,
    photos: pins.filter(({ category }) => category === "photo"),
  })
);

/** The cities one can visit. Without a home pack the journey stays hidden. */
export const openCities = home.scene.pack ? cities.filter(isReady) : [];

export const isOpen = ({ id }: { id: string }) =>
  openCities.some((city) => city.id === id);

/** The city one can visit under this name, if there is one */
export const openCity = (id: string | null) =>
  openCities.find((city) => city.id === id);
