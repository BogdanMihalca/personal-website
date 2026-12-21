import { photoPin } from "../../core/pins";
import type { CityConfig } from "../../core/types";

export const bali: CityConfig = {
  id: "bali",
  name: "Bali",
  country: "Indonesia",
  iataCode: "DPS",
  stampIcon: "wave",
  chapter: "travel",
  subtitle: "Travel chapter",
  tagline: "Rice terraces, scooters and surf.",
  status: "ready",
  coordinates: { lat: -8.4095, lng: 115.1889 },
  timezone: "Asia/Makassar",
  framing: "island",
  airspace: {
    issPass: false,
    commercialPlanes: 0,
    lightAircraft: 0,
    helicopters: 0,
    customSkyEntities: ["kites", "birds"],
  },
  defaultCamera: {
    position: [-12.62, 31.72, 45.69],
    target: [-4.6, 2.9, -4],
  },
  pins: [
    photoPin(
      "bali",
      "terraces",
      "Rice terraces",
      "Tegallalang",
      [-13, 1, -8.6]
    ),
    photoPin("bali", "gate", "Temple gate", "Ubud", [-4.5, 2.6, -2.6]),
    photoPin("bali", "beach", "The beach", "South coast", [-8, 1, 2]),
    photoPin("bali", "agung", "Mount Agung", "Karangasem", [-6, 1.4, -13]),
  ],
  easterEggs: [
    {
      id: "monkey",
      label: "Cheeky",
      hint: "Someone small plays by the gate",
      meshName: "dps-monkey",
    },
    {
      id: "surfer",
      label: "Set wave",
      hint: "Look past the breakers",
      meshName: "dps-surfer",
    },
    {
      id: "scooter",
      label: "Two wheels",
      hint: "Something winds up the hills",
      meshName: "dps-scooter",
    },
    {
      id: "warung",
      label: "Nasi goreng",
      hint: "Lunch by the beach",
      meshName: "dps-warung",
    },
    {
      id: "mount-agung",
      label: "Summit",
      hint: "Smoke at the very top",
      meshName: "dps-plume",
    },
    {
      id: "dps-postcard",
      label: "Postcard",
      hint: "Take a picture home",
      meshName: "postcard",
    },
  ],
};
