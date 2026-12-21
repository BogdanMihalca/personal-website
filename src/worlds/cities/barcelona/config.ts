import { photoPin } from "../../core/pins";
import type { CityConfig } from "../../core/types";

export const barcelona: CityConfig = {
  id: "barcelona",
  name: "Barcelona",
  country: "Spain",
  iataCode: "BCN",
  stampIcon: "octagon",
  chapter: "home",
  subtitle: "Home now",
  tagline: "Where I live, run and build. The ground station listens from here.",
  status: "ready",
  coordinates: { lat: 41.3874, lng: 2.1686 },
  timezone: "Europe/Madrid",
  framing: "coastal",
  airspace: {
    issPass: true,
    commercialPlanes: 1,
    lightAircraft: 0,
    helicopters: 0,
    customSkyEntities: ["birds"],
  },
  defaultCamera: {
    position: [-12.62, 31.72, 45.69],
    target: [-4.6, 2.9, -4],
  },
  pins: [
    photoPin(
      "barcelona",
      "beach",
      "Barceloneta",
      "La Barceloneta",
      [0.4, 1.1, 0.9]
    ),
    photoPin("barcelona", "port", "Port Vell", "Port Vell", [-10.4, 1.5, 1.4]),
    photoPin(
      "barcelona",
      "eixample",
      "Eixample",
      "Dreta de l’Eixample",
      [5.6, 1.7, -7.8]
    ),
    photoPin("barcelona", "montjuic", "Montjuïc", "Montjuïc", [-17, 1.3, 0.4]),
    photoPin(
      "barcelona",
      "tibidabo",
      "Tibidabo",
      "Collserola",
      [-4.9, 1.5, -13.2]
    ),
  ],
  easterEggs: [
    {
      id: "a-runner",
      label: "10K",
      hint: "Someone is in a hurry by the sea",
      meshName: "bcn-runner",
    },
    {
      id: "coffee-stop",
      label: "Caffeine",
      hint: "Follow the steam",
      meshName: "bcn-cafe",
    },
    {
      id: "cable-car",
      label: "Red cabin",
      hint: "Look up over the port",
      meshName: "bcn-cabin",
    },
    {
      id: "columbus",
      label: "That way",
      hint: "He is pointing at something",
      meshName: "bcn-column",
    },
    {
      id: "el-prat-airport",
      label: "Boarding",
      hint: "Head south-west",
      meshName: "bcn-airport",
    },
    {
      id: "contact-iss",
      label: "Ground Station",
      hint: "Something passes overhead",
      meshName: "iss-station",
    },
    {
      id: "barrel-roll",
      label: "El Prat takeoff",
      hint: "Tap a departing plane",
      meshName: "air-departure",
    },
    {
      id: "bcn-postcard",
      label: "Postcard",
      hint: "Take a picture home",
      meshName: "postcard",
    },
  ],
};
