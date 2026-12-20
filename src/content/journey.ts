import { packs } from "@/scenes/index";
import type { Spot } from "@/scenes/types";
import { home } from "@/site.config";

/**
 * The cities of the journey, in life order. To replace a placeholder photo, put
 * the new file in public/photos/<city>/ under the same name, then write its
 * caption here and remove `placeholder`. Never invent a memory or a date.
 */
export interface Photo {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Where it was taken, as it stands on the card */
  place: string;
  /** For example "May 2026" */
  when?: string;
  caption: string;
  placeholder?: boolean;
  /** Where its pin stands in the 3D city, and how high */
  at: Spot;
  pin: number;
}

export interface Stop {
  id: string;
  city: string;
  lat: number;
  lon: number;
  timeZone: string;
  relation: string;
  story: string;
  photos: Photo[];
}

const photo = (
  city: string,
  id: string,
  place: string,
  at: Spot,
  pin = 1.2
): Photo => ({
  id,
  src: `/photos/${city}/${id}.jpg`,
  width: 1200,
  height: 900,
  alt: `${place} in the model city, standing in for a photo`,
  place,
  caption: "Photo and story to follow.",
  placeholder: true,
  at,
  pin,
});

export const journey: Stop[] = [
  {
    id: "oradea",
    city: "Oradea",
    lat: 47.0465,
    lon: 21.9189,
    timeZone: "Europe/Bucharest",
    relation: "Origin",
    story: "Where I grew up, studied, and taught kids to code.",
    photos: [
      photo("oradea", "unirii", "Piața Unirii", [-4, 4.4], 1.3),
      photo("oradea", "river", "Crișul Repede", [1.5, 0.2], 0.9),
      photo("oradea", "fortress", "Oradea Fortress", [8.4, 4.4], 1.4),
      photo("oradea", "classroom", "The classroom", [2.8, -6.4], 1.8),
    ],
  },
  {
    id: "barcelona",
    city: "Barcelona",
    lat: 41.3874,
    lon: 2.1686,
    timeZone: "Europe/Madrid",
    relation: "Home now",
    story: "Where I live, run and build. The ground station listens from here.",
    photos: [
      photo("barcelona", "beach", "Barceloneta", [0.4, 0.9], 1.1),
      photo("barcelona", "port", "Port Vell", [-10.4, 1.4], 1.5),
      photo("barcelona", "eixample", "Eixample", [5.6, -7.8], 1.7),
      photo("barcelona", "montjuic", "Montjuïc", [-17, 0.4], 1.3),
      photo("barcelona", "tibidabo", "Tibidabo", [-4.9, -13.2], 1.5),
    ],
  },
  {
    id: "bangkok",
    city: "Bangkok",
    lat: 13.7563,
    lon: 100.5018,
    timeZone: "Asia/Bangkok",
    relation: "Travel chapter",
    story: "River boats, temples and night markets.",
    photos: [
      photo("bangkok", "wat-arun", "Wat Arun", [-12, -3.6], 4.4),
      photo("bangkok", "river", "Chao Phraya", [5, 4], 0.9),
      photo("bangkok", "market", "Night market", [2.4, -0.6], 1.4),
      photo("bangkok", "palace", "Grand Palace", [-3, 6], 3),
    ],
  },
  {
    id: "bali",
    city: "Bali",
    lat: -8.4095,
    lon: 115.1889,
    timeZone: "Asia/Makassar",
    relation: "Travel chapter",
    story: "Rice terraces, scooters and surf.",
    photos: [
      photo("bali", "terraces", "Rice terraces", [-13, -8.6], 1),
      photo("bali", "gate", "Temple gate", [-4.5, -2.6], 2.6),
      photo("bali", "beach", "The beach", [-8, 2], 1),
      photo("bali", "agung", "Mount Agung", [-6, -13], 1.4),
    ],
  },
];

/** Shows every city with its placeholders, to look at them before launch */
const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW_CITIES === "1";

/**
 * A city opens in full screen once it has a 3D pack and a real photo. The home
 * city opens with placeholders, since the hero already shows it.
 */
export const isOpen = ({ id, photos }: Stop) =>
  packs.includes(id) &&
  (id === home.scene.pack ||
    PREVIEW ||
    photos.some(({ placeholder }) => !placeholder));

/** The stop one can visit under this name, if there is one */
export const openStop = (id: string | null) =>
  journey.find((stop) => stop.id === id && isOpen(stop));
