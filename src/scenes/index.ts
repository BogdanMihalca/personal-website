import { generic } from "./generic";
import type { CityPack } from "./types";

/** The cities with a 3D pack of their own */
export const packs = ["barcelona", "oradea", "bangkok", "bali"];

/** Loads one landmark pack. Cities without one get the generic scene. */
export async function loadPack(name: string | null): Promise<CityPack> {
  switch (name) {
    case "barcelona":
      return (await import("./barcelona")).barcelona;
    case "oradea":
      return (await import("./oradea")).oradea;
    case "bangkok":
      return (await import("./bangkok")).bangkok;
    case "bali":
      return (await import("./bali")).bali;
    default:
      return generic;
  }
}
