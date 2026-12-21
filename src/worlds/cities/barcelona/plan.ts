import type { CityScene, Spot } from "../../core/types";

// Seen from the sea, looking north-west: El Prat on the left, the Fòrum on the
// right, Collserola at the back. The beaches have their real order and their
// real lengths, at about 270 metres to one unit.

/** Port Vell, between the Rambla and Barceloneta */
export const PORT: NonNullable<CityScene["basin"]> = {
  x: [-11.4, -5.6],
  z: -0.9,
};

interface Beach {
  name: string;
  x: [from: number, to: number];
  /** How deep the sea has cut into it between its breakwaters */
  cove: number;
}
const BEACHES: Beach[] = [
  { name: "Sant Sebastià", x: [-3.9, -1.45], cove: 0.22 },
  { name: "Sant Miquel", x: [-1.45, 0.1], cove: 0.2 },
  { name: "Barceloneta", x: [0.1, 1.7], cove: 0.34 },
  { name: "Somorrostro", x: [1.7, 3.65], cove: 0.42 },
  { name: "Nova Icària", x: [6.4, 7.95], cove: 0.42 },
  { name: "Bogatell", x: [7.95, 10.55], cove: 0.5 },
  { name: "Mar Bella", x: [10.55, 12.45], cove: 0.46 },
  { name: "Nova Mar Bella", x: [12.45, 14], cove: 0.44 },
  { name: "Llevant", x: [14, 15.4], cove: 0.4 },
];
/** Between the two rows of beaches */
export const OLYMPIC_PORT: Spot = [3.65, 6.4];
/** Where a breakwater keeps the sand in its place */
export const ESPIGONS = [1.7, 7.95, 10.55, 12.45, 14, 15.4];

/** The coast without its coves. Barceloneta reaches far out into the sea. */
export const shoreline = (x: number) =>
  1.6 +
  Math.sin(x * 0.12) * 0.8 +
  (x < -9 ? (-9 - x) * 0.09 : 0) +
  2.7 * Math.exp(-(((x + 5.2) / 4.2) ** 2));

export function coast(x: number) {
  const beach = BEACHES.find(({ x: [from, to] }) => x > from && x < to);
  if (!beach) return shoreline(x);
  const [from, to] = beach.x;
  const share = (x - from) / (to - from);
  return shoreline(x) - beach.cove * Math.sin(share * Math.PI) ** 0.75;
}

/** Passeig Marítim, from the W to the Fòrum. It does not follow the coves. */
export const PASSEIG: Spot[] = Array.from({ length: 34 }, (_, i): Spot => {
  const x = -4.3 + (i / 33) * 20.8;
  return [x, shoreline(x) - 1.95];
});

export const SAGRADA: Spot = [2.1, -6.5];
export const GLORIES: Spot = [6.7, -3.1];
export const CAMP_NOU: Spot = [-19.4, -6.9];
export const PALAU: Spot = [-16.9, -6.6];
export const COLOM: Spot = [-10.6, -1.6];
export const HOTEL_W: Spot = [-4.85, shoreline(-4.85) - 0.55];
export const MOLL: Spot = [-8.5, 0.45];
export const MARKET: Spot = [-2.5, -0.1];
export const GAS: Spot = [-0.15, -0.45];
export const ESTEL: Spot = [-0.65, coast(-0.65) - 0.8];
export const PEIX: Spot = [2.45, coast(2.45) - 1.05];
export const TOWERS: Spot = [2.5, shoreline(2.5) - 2.75];
export const FORUM: Spot = [16.1, shoreline(16.1) - 1.15];
export const BUNKERS: Spot = [5.4, -10.2];
/** The cable car: from Miramar over the World Trade Center to Sant Sebastià */
export const MIRAMAR: Spot = [-12.9, -0.3];
export const JAUME: Spot = [-12.5, 2];
export const SEBASTIA: Spot = [-3.75, shoreline(-3.75) - 1.1];

/** Three cafés: on the Paral·lel, and two in the Eixample by Urquinaona */
export const CAFE_JOMO: Spot = [-11.4, -3.4];
export const CAFE_PRIMATE: Spot = [-5.2, -4.85];
export const CAFE_SAGA: Spot = [-4.3, -5.65];

/** Avinguda Diagonal, which cuts across the whole grid and through Glòries */
export const DIAGONAL = 0.34;
export const diagonal = (x: number) => GLORIES[1] + (x - GLORIES[0]) * DIAGONAL;

/** La Rambla, from Plaça Catalunya down to Columbus */
export const RAMBLA: Spot[] = [
  [-8.9, -5.1],
  [-9.6, -3.6],
  [-10.4, -2.2],
];
/** Via Laietana, which cuts the old town in two */
export const LAIETANA: Spot[] = [
  [-6.2, -5],
  [-6.3, -3.2],
  [-6.9, -1.3],
];
/** Between the old town and the Vila Olímpica */
export const PARK = { at: [0.6, -2.1] as Spot, size: [1.6, 1.25] as Spot };
/** Where the castellers meet, between the cathedral and La Rambla */
export const CASTELL: Spot = [-8.5, -1.75];
/** Tibidabo: where the church stands, and the terrace with the rides below it */
export const SUMMIT = { at: [-6.85, -14.5] as Spot, top: 4.25 };
export const RIDES = { top: 3.78 };
/** The funicular up to it, from Plaça del Doctor Andreu */
export const CUCA = { from: [-2.6, -10.6] as Spot, to: [-4.45, -12.7] as Spot };
export const FABRA: Spot = [-7.3, -10.85];
/** Park Güell, at the foot of the hills */
export const GUELL: Spot = [0.6, -11];
