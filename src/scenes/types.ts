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
  | "airport";

export interface Landmark {
  kind: LandmarkKind;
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

export interface Hill {
  at: Spot;
  size: [width: number, height: number, depth: number];
}

interface CableStop {
  at: Spot;
  height: number;
}

/** A city for the hero scene. `home.scene.pack` in site.config.ts picks one. */
export interface CityPack {
  /** Where the land ends, for every x between -38 and 30 */
  coast: (x: number) => number;
  /** The part of the coast with sand. The rest has quays. */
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
  /** Main streets with trees and traffic */
  streets: { spots: Spot[]; width: number }[];
  hills: Hill[];
  /** The stops of a cable car, with their height above the ground */
  cableCar?: CableStop[];
  /** The way a plane takes from the runway into the sky */
  departures?: [x: number, y: number, z: number][];
  landmarks: Landmark[];
  /** Launch pad LC-01 */
  pad: { desktop: number; phone: number };
}

export const labelled = (pack: CityPack) =>
  pack.landmarks.filter(
    (landmark): landmark is Landmark & { name: string } => !!landmark.name
  );
