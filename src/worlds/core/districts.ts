import type { CityConfig, WorldPin } from "./types";

/** Below this zoom the pins of a district stand together as one beacon */
export const BLOOM = 1.35;

export interface PinGroup {
  name: string;
  /** Their places in city.pins */
  members: number[];
  /** The one nearest to the middle, which the camera flies to */
  heart: WorldPin;
}

/** The pins of a city by district, each with the one it is nearest to */
export function groupPins({ districts = [], pins }: CityConfig): PinGroup[] {
  const away = (pin: WorldPin, [x, z]: [number, number]) =>
    Math.hypot(pin.position[0] - x, pin.position[2] - z);
  const members = districts.map((): number[] => []);
  pins.forEach((pin, i) => {
    const distances = districts.map(({ at }) => away(pin, at));
    members[distances.indexOf(Math.min(...distances))]?.push(i);
  });
  return districts.flatMap(({ name, at }, i) =>
    members[i].length
      ? {
          name,
          members: members[i],
          heart: members[i]
            .map((member) => pins[member])
            .reduce((best, pin) => (away(pin, at) < away(best, at) ? pin : best)),
        }
      : []
  );
}
