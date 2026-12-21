import type { CityId, Vec3, WorldPin } from "./types";

/**
 * A photo pin. The picture lies in public/photos/<city>/<id>.jpg. Until the real
 * one arrives a view of the model city stands in and the pin says so. When it is
 * there, pass its `summary` and `dateTaken`, which also drops the placeholder.
 * Never invent a memory or a date.
 */
export function photoPin(
  city: CityId,
  id: string,
  title: string,
  neighborhood: string,
  position: Vec3,
  real?: Pick<WorldPin, "summary" | "dateTaken" | "cameraOffset">
): WorldPin {
  const file = `/photos/${city}/${id}.jpg`;
  return {
    id,
    category: "photo",
    title,
    neighborhood,
    position,
    summary: "Photo and story to follow.",
    photoUrl: file,
    thumbnailUrl: file,
    placeholder: !real?.summary,
    ...real,
  };
}

/**
 * A café that exists: its name, its address and a link to the map. The order
 * stays out until somebody says what they drink there.
 */
export const cafePin = (
  egg: string,
  id: string,
  title: string,
  neighborhood: string,
  position: Vec3,
  address: string
): WorldPin => ({
  id,
  category: "coffee",
  title,
  neighborhood,
  position,
  summary: address,
  meta: {
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${title}, ${address}`)}`,
  },
  egg,
});

/**
 * A place for coffee. It stands in until the real address is known, so it names
 * a neighbourhood and an order, and no café. Opening it finds the easter egg.
 */
export const coffeePin = (
  egg: string,
  id: string,
  title: string,
  neighborhood: string,
  position: Vec3,
  order: string,
  tip: string,
  category: "coffee" | "food" = "coffee"
): WorldPin => ({
  id,
  category,
  title,
  neighborhood,
  position,
  summary: "The real address follows. Until then, this is what to ask for.",
  placeholder: true,
  meta: { order, tip },
  egg,
});
