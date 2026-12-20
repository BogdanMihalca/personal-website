import { generic } from "./generic";
import type { CityPack } from "./types";

/** Loads one landmark pack. Cities without one get the generic scene. */
export async function loadPack(name: string | null): Promise<CityPack> {
  switch (name) {
    case "barcelona":
      return (await import("./barcelona")).barcelona;
    default:
      return generic;
  }
}
