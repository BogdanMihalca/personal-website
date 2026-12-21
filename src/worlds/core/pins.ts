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
