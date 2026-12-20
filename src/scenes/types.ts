import type { BufferGeometry } from "three";

/** A spot on the ground: x runs west to east, z runs from the hills to the sea. */
export type Spot = [x: number, z: number];

export type LandmarkKind =
  | "spires"
  | "bullet"
  | "sail"
  | "fortress"
  | "column"
  | "temple"
  | "mast"
  | "pylon"
  | "twins"
  | "marina"
  | "cargo"
  | "cruise"
  | "airport"
  | "cafe";

export interface Landmark {
  /** A shape every city has, or one from the pack's own `shapes` */
  kind: LandmarkKind | (string & {});
  at: Spot;
  scale?: number;
  /** Floats on the water */
  afloat?: boolean;
  turn?: number;
  /** Shown on hover or tap. Leave it out for landmarks without a label. */
  name?: string;
  /** A short remark under the name */
  quip?: string;
  /** Heights above the ground of the label and of the point one hovers */
  label?: number;
  hover?: number;
}

export type Mover =
  | "runner"
  | "cabin"
  | "tram"
  | "train"
  | "tuktuk"
  | "longtail"
  | "scooter"
  | "surfer"
  | "monkey";

export type Traffic = "cars" | "tuktuks" | "scooters";

export interface Hill {
  at: Spot;
  size: [width: number, height: number, depth: number];
  /** A volcano: a straight cone with a crater, never terraced */
  cone?: boolean;
}

interface CableStop {
  at: Spot;
  height: number;
}

/** A city for the hero scene. `home.scene.pack` in site.config.ts picks one. */
export interface CityPack {
  /** Where the land ends, for every x between -38 and 30 */
  coast: (x: number) => number;
  /** False for a city far from the sea. Then `coast` only marks the front. */
  sea?: boolean;
  /** A river through the city, as a line of spots from west to east */
  river?: { spots: Spot[]; width: number };
  /** Boats on the river, going up and down */
  riverBoats?: number;
  /** Hills cut into steps this high, like rice terraces */
  terraces?: number;
  /** Where people walk and run, when it is not along a beach */
  walk?: Spot[];
  /** Rails with their trains. Above 0, a viaduct carries them. */
  rails?: { spots: Spot[]; height: number; train: "tram" | "skytrain" }[];
  /** Surfers wait for waves between these two x */
  surf?: [from: number, to: number];
  /** A monkey plays here */
  monkey?: Spot;
  /** Landmark shapes only this city has, under the name used as `kind` */
  shapes?: Record<string, () => BufferGeometry>;
  /** The part of the coast with sand. The rest has quays. Empty for none. */
  beach: [from: number, to: number];
  /** A harbour cut into the land, open to the sea */
  basin?: { x: [number, number]; z: number };
  palette: {
    ground: string;
    /** Four colours for the houses */
    walls: [string, string, string, string];
    roofs: string[];
    courtyard: string;
    hill: string;
    tree: string;
    sand: string;
    shore: string;
    deep: string;
    stone: string;
    street: string;
  };
  grid: {
    /** Blocks with cut corners around a courtyard, like the Eixample */
    chamfered: boolean;
    /** From the middle of one block to the next */
    step: number;
    x: [from: number, to: number];
    z: [from: number, to: number];
    /** Streets, squares and hills stay free of blocks */
    isOpen: (x: number, z: number) => boolean;
  };
  /** An area with smaller, irregular houses */
  oldTown?: { x: [number, number]; z: [number, number] };
  /** Main streets with their traffic. Null keeps a street free of it. */
  streets: { spots: Spot[]; width: number; traffic?: Traffic | null }[];
  hills: Hill[];
  /** The stops of a cable car, with their height above the ground */
  cableCar?: CableStop[];
  /** The way a plane takes from the runway into the sky */
  departures?: [x: number, y: number, z: number][];
  landmarks: Landmark[];
  /** A name and a remark for what moves */
  movers?: Partial<Record<Mover, { name: string; quip: string }>>;
  /**
   * Small things to discover. The id is the name of a landmark or mover, or one
   * of: rocket, station, trick, photo, night.
   */
  finds?: { id: string; title: string; hint: string }[];
  /** Launch pad LC-01 */
  pad: { desktop: number; phone: number; z?: number };
}

interface Labelled {
  name: string;
  quip?: string;
}

export const labelled = (pack: CityPack) =>
  pack.landmarks.filter(
    (landmark): landmark is Landmark & Labelled => !!landmark.name
  );

/** Everything in a city that has a name, in the order of the keyboard */
export const named = (pack: CityPack): Labelled[] => [
  ...labelled(pack),
  ...Object.values(pack.movers ?? {}),
];
