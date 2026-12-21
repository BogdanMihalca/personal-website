import { photoPin } from "../../core/pins";
import type { CityConfig } from "../../core/types";

export const oradea: CityConfig = {
  id: "oradea",
  name: "Oradea",
  country: "Romania",
  iataCode: "OMR",
  stampIcon: "star-fort",
  chapter: "origin",
  subtitle: "Origin",
  tagline: "Where I grew up, studied, and taught kids to code.",
  status: "ready",
  coordinates: { lat: 47.0465, lng: 21.9189 },
  timezone: "Europe/Bucharest",
  framing: "river-valley",
  airspace: {
    issPass: false,
    commercialPlanes: 0,
    lightAircraft: 1,
    helicopters: 0,
    customSkyEntities: ["birds"],
  },
  defaultCamera: {
    position: [-12.62, 31.72, 45.69],
    target: [-4.6, 2.9, -4],
  },
  pins: [
    photoPin("oradea", "unirii", "Piața Unirii", "Old Town", [-4, 1.3, 4.4]),
    photoPin("oradea", "river", "Crișul Repede", "Riverside", [1.5, 0.9, 0.2]),
    photoPin(
      "oradea",
      "fortress",
      "Oradea Fortress",
      "Cetate",
      [8.4, 1.4, 4.4]
    ),
    photoPin(
      "oradea",
      "classroom",
      "The classroom",
      "University quarter",
      [2.8, 1.8, -6.4]
    ),
  ],
  easterEggs: [
    {
      id: "tram",
      label: "Ding ding",
      hint: "Something yellow crosses a bridge",
      meshName: "omr-tram",
    },
    {
      id: "classroom",
      label: "Green flag",
      hint: "Where the first code was taught",
      meshName: "omr-classroom",
    },
    {
      id: "oradea-fortress",
      label: "Five points",
      hint: "A star on the ground",
      meshName: "omr-starfort",
    },
    {
      id: "black-eagle-palace",
      label: "Black eagle",
      hint: "Look for a bird of stone",
      meshName: "omr-palace",
    },
    {
      id: "a-runner",
      label: "Morning run",
      hint: "Someone jogs by the water",
      meshName: "omr-runner",
    },
    {
      id: "omr-postcard",
      label: "Postcard",
      hint: "Take a picture home",
      meshName: "postcard",
    },
  ],
};
