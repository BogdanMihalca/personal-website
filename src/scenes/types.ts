/** A spot on the slab: x runs west to east, z runs from the hills to the sea. */
export type Spot = [x: number, z: number];

export type LandmarkKind =
  "spires" | "bullet" | "sail" | "castle-hill" | "column" | "temple" | "mast";

export interface Landmark {
  kind: LandmarkKind;
  at: Spot;
  scale?: number;
  /** Shown on hover or tap. Leave it out for landmarks without a label. */
  name?: string;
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
  /** Where the land ends, for every x between -22 and 22 */
  coast: (x: number) => number;
  grid: {
    /** Cut corners, like the blocks of the Eixample */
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
