import type { BufferGeometry } from "three";
import type { World } from "../engine/world";

// ---- what the interface knows about a city: light enough for any page

export type CityId =
  "barcelona" | "oradea" | "bangkok" | "bali" | (string & {});
export type CityChapter = "origin" | "home" | "lived" | "travel";
export type WeatherCondition =
  "clear" | "partly-cloudy" | "overcast" | "rain" | "storm" | "fog" | "snow";
export type PinCategory = "photo" | "coffee" | "food" | "trivia" | "spot";
export type StampIcon = "octagon" | "star-fort" | "spire" | "wave";
export type Vec3 = [x: number, y: number, z: number];

export interface LiveWeather {
  temperatureC: number;
  condition: WeatherCondition;
  /** How hard it rains or snows, or how thick the fog is, from 0 to 1 */
  strength: number;
  /** 0 to 100 */
  cloudCover: number;
  windSpeedKmh: number;
  /** Where the wind comes from, clockwise from north */
  windDirectionDeg: number;
  isDay: boolean;
  fetchedAt: number;
}

/** A question behind a pin, with one right answer */
export interface PinQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  /** Shown once it is answered */
  explanation: string;
}

export interface WorldPin {
  id: string;
  category: PinCategory;
  title: string;
  neighborhood: string;
  /** x and z on the ground, y above it */
  position: Vec3;
  /** Where the camera goes, seen from the pin */
  cameraOffset?: Vec3;
  summary: string;
  photoUrl?: string;
  thumbnailUrl?: string;
  /** For example "May 2026" */
  dateTaken?: string;
  /** Stands in until the real photo and story arrive */
  placeholder?: boolean;
  meta?: { order?: string; tip?: string; mapsUrl?: string };
  quiz?: PinQuiz;
  /** The easter egg that opening this pin finds */
  egg?: string;
}

/** One riddle of "Find it": the answer is a click on a place */
export interface Clue {
  /** The name of the landmark one has to click */
  place: string;
  clue: string;
  /** Told once it is found */
  story: string;
}

interface EasterEggDef {
  id: string;
  label: string;
  hint: string;
  /**
   * The object in the scene one clicks for it. Whoever builds that object says
   * with world.egg(id, …) what happens. The name "postcard" is the button in the
   * interface, and "weather-rain" is the rain itself.
   */
  meshName: string;
  /** What one learns when it is found */
  note?: string;
  /** Heard when the sound is on */
  sound?: SoundEffect;
  /** "dusk" is content with a low sun, too */
  requiresNight?: boolean | "dusk";
  requiresWeather?: WeatherCondition[];
}

export interface AirspaceConfig {
  issPass: boolean;
  commercialPlanes: number;
  lightAircraft: number;
  helicopters: number;
  customSkyEntities?: ("kites" | "birds" | "lanterns" | "hot-air-balloons")[];
}

/** A part of the city. From afar its pins stand together under this name. */
export interface District {
  name: string;
  /** Every pin belongs to the district it is nearest to */
  at: [x: number, z: number];
}

export interface CityConfig {
  /** Four or five of them; without any the pins always stand alone */
  districts?: District[];
  id: CityId;
  name: string;
  country: string;
  iataCode: string;
  stampIcon: StampIcon;
  chapter: CityChapter;
  subtitle: string;
  tagline: string;
  status: "ready" | "coming-soon";
  coordinates: { lat: number; lng: number };
  /** IANA name */
  timezone: string;
  framing: "coastal" | "river-valley" | "island";
  airspace: AirspaceConfig;
  defaultCamera: { position: Vec3; target: Vec3 };
  pins: WorldPin[];
  easterEggs: EasterEggDef[];
  instrument?: Instrument;
  /** What "Find it" draws its rounds from */
  clues?: Clue[];
  /** What one hears, and where in the city it comes from */
  soundscape?: SoundSpot[];
}

export type SoundStem =
  | "waves"
  | "surf"
  | "river"
  | "cafe"
  | "market"
  | "bells"
  | "boats"
  | "cicadas"
  // The voices only one city has
  | "tram"
  | "birds"
  | "gulls"
  | "skytrain"
  | "tuktuk"
  | "temple"
  | "khim"
  | "gamelan"
  | "frogs";
export type SoundEffect =
  | "bell"
  | "chime"
  | "horn"
  | "splash"
  | "steam"
  | "spark"
  | "swoosh"
  | "right"
  | "wrong"
  | "win"
  | "shutter"
  | "rocket"
  | "jet"
  | "geese"
  | "organ"
  | "roar"
  | "train"
  | "bubbles"
  | "typing"
  | "orchestra"
  | "waltz"
  | "ball"
  | "hum"
  | "harp"
  | "strum"
  | "glass"
  | "coins"
  | "gong"
  | "bowl"
  | "gralla"
  | "applause"
  | "chant"
  | "drums"
  | "nyepi"
  | "monkey"
  | "paddle";
/** What the landmarks of a city play when the mouse runs over them */
export type Instrument = "bells" | "khim" | "gamelan";
export interface SoundSpot {
  stem: SoundStem;
  at: [x: number, z: number];
  /** 0 to 1 */
  level: number;
  /** The object it moves along with. Until that one is there it stays at `at`. */
  follow?: string;
  /** Only heard then */
  when?: "day" | "night";
}

// ---- what the 3D engine builds a city from: loaded with the city

/** A spot on the ground: x runs west to east, z runs from the hills to the sea. */
export type Spot = [x: number, z: number];

export type LandmarkKind =
  | "spires"
  | "bullet"
  | "sail"
  | "fortress"
  | "column"
  | "mast"
  | "pylon"
  | "twins"
  | "marina"
  | "cargo"
  | "cruise"
  | "airport"
  | "cafe";

interface Landmark {
  /** The name of its object in the scene, such as bcn-torre-glories. An easter egg finds it by this. */
  id: string;
  /** The easter egg behind it, when several objects share one */
  egg?: string;
  /** How far around its hover point it can be clicked. 1.2 by default. */
  reach?: number;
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
  /** Something true about it, for a click. An easter egg answers instead. */
  fact?: string;
  /** Its voice, heard on a click */
  sound?: SoundEffect;
  /** Heights above the ground of the label and of the point one hovers */
  label?: number;
  hover?: number;
}

export type Mover = "runner" | "cabin";

export type Traffic = "cars" | "tuktuks" | "scooters";

interface Hill {
  at: Spot;
  size: [width: number, height: number, depth: number];
  /** A volcano: a straight cone with a crater, never terraced */
  cone?: boolean;
  /** Flat on top, with steep sides */
  mesa?: boolean;
}

interface CableStop {
  at: Spot;
  height: number;
}

interface MoverInfo {
  id: string;
  name: string;
  quip: string;
  fact?: string;
  sound?: SoundEffect;
}

/** The 3D side of a city. `home.scene.pack` in site.config.ts picks the one of the hero. */
export interface CityScene {
  /** Where the land ends, for every x between -38 and 30 */
  coast: (x: number) => number;
  /**
   * Where the model has melted into the page: a soft oval around `at`. Every
   * city uses the same fade, see engine/edge.ts. By default the one of a coast.
   */
  edge?: { at: Spot; size: Spot };
  /** False for a city far from the sea. Then `coast` only marks the front. */
  sea?: boolean;
  /** A river through the city, as a line of spots from west to east */
  river?: { spots: Spot[]; width: number };
  /** One long ridge that flows into the hills: its height, before any steps */
  ridge?: (x: number, z: number) => number;
  /** Hills cut into steps this high, like rice terraces */
  terraces?: number;
  /** Where people walk and run, when it is not along a beach */
  walk?: Spot[];
  /** False when the city brings boats of its own */
  sailboats?: boolean;
  /** Landmark shapes only this city has, under the name used as `kind` */
  shapes?: Record<string, () => BufferGeometry>;
  /** The part of the coast with sand. The rest has quays. Empty for none. */
  beach: [from: number, to: number];
  /** A harbour cut into the land, open to the sea */
  basin?: { x: [number, number]; z: number };
  palette: {
    ground: string;
    /** The colours of the houses, up to eight */
    walls: string[];
    roofs: string[];
    courtyard: string;
    hill: string;
    tree: string;
    sand: string;
    shore: string;
    deep: string;
    stone: string;
    street: string;
    /** Bare rock where the land falls steeply */
    cliff?: string;
    /** How colourful the puddles are at night, 0 to 1 */
    neon?: number;
    /** How bright the city lights stand on the water at night */
    glow?: number;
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
  /** Traffic keeps left */
  keepsLeft?: boolean;
  /** Main streets with their traffic. Null keeps a street free of it. */
  streets: { spots: Spot[]; width: number; traffic?: Traffic | null }[];
  hills: Hill[];
  /** Where no wild tree grows, because something stands there */
  clearings?: { at: Spot; radius: number }[];
  /** The stops of a cable car, with their height above the ground */
  cableCar?: CableStop[];
  /** The way a plane takes from the runway into the sky */
  departures?: [x: number, y: number, z: number][];
  landmarks: Landmark[];
  /** A name and a remark for what moves */
  movers?: Partial<Record<Mover, MoverInfo>>;
  /** Everything only this city has: its houses, its traffic, its easter eggs */
  build?: (world: World) => void | Promise<void>;
}
