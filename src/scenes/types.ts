/** A spot on the ground: x runs west to east, z runs from the hills to the sea. */
export type Spot = [x: number, z: number];

export type LandmarkKind =
  "spires" | "bullet" | "sail" | "fortress" | "column" | "temple" | "mast";

export interface Landmark {
  kind: LandmarkKind;
  at: Spot;
  /** Height of the ground it stands on */
  base?: number;
  scale?: number;
  /** Shown on hover or tap. Leave it out for landmarks without a label. */
  name?: string;
  /** A short remark under the name */
  quip?: string;
  /** Height of the label, and of the point one hovers */
  label?: number;
  hover?: number;
}

export interface Hill {
  at: Spot;
  size: [width: number, height: number, depth: number];
}

/** A city for the hero scene. `home.scene.pack` in site.config.ts picks one. */
export interface CityPack {
  /** Where the land ends, for every x between -34 and 34 */
  coast: (x: number) => number;
  palette: {
    ground: string;
    wall: string;
    roofs: string[];
    courtyard: string;
    hill: string;
    tree: string;
    sand: string;
    shore: string;
    deep: string;
    stone: string;
  };
  grid: {
    /** Blocks with cut corners around a courtyard, like the Eixample */
    chamfered: boolean;
    columns: [from: number, to: number];
    rows: [from: number, to: number];
    /** Streets, squares and hills stay free of blocks */
    isOpen: (x: number, z: number) => boolean;
  };
  /** An area with smaller, irregular houses */
  oldTown?: { x: [number, number]; z: [number, number] };
  hills: Hill[];
  landmarks: Landmark[];
  /** Launch pad LC-01 */
  pad: { desktop: number; phone: number };
}

export const labelled = (pack: CityPack) =>
  pack.landmarks.filter(
    (landmark): landmark is Landmark & { name: string } => !!landmark.name
  );
