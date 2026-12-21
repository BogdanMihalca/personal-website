import { photoPin } from "../../core/pins";
import type { CityConfig } from "../../core/types";

export const bangkok: CityConfig = {
  id: "bangkok",
  name: "Bangkok",
  country: "Thailand",
  iataCode: "BKK",
  stampIcon: "spire",
  chapter: "travel",
  subtitle: "Travel chapter",
  tagline: "River boats, temples and night markets.",
  status: "ready",
  coordinates: { lat: 13.7563, lng: 100.5018 },
  timezone: "Asia/Bangkok",
  framing: "river-valley",
  airspace: {
    issPass: false,
    commercialPlanes: 1,
    lightAircraft: 0,
    helicopters: 0,
    customSkyEntities: ["lanterns"],
  },
  defaultCamera: {
    position: [-12.62, 31.72, 45.69],
    target: [-4.6, 2.9, -4],
  },
  pins: [
    photoPin("bangkok", "wat-arun", "Wat Arun", "Thonburi", [-12, 4.4, -3.6]),
    photoPin("bangkok", "river", "Chao Phraya", "Riverside", [5, 0.9, 4]),
    photoPin("bangkok", "market", "Night market", "Old town", [2.4, 1.4, -0.6]),
    photoPin("bangkok", "palace", "Grand Palace", "Phra Nakhon", [-3, 3, 6]),
  ],
  easterEggs: [
    {
      id: "skytrain",
      label: "Next stop",
      hint: "Something runs above the street",
      meshName: "bkk-train",
    },
    {
      id: "tuk-tuk",
      label: "Three wheels",
      hint: "Find the loudest taxi",
      meshName: "bkk-tuktuk",
    },
    {
      id: "longtail-boat",
      label: "Full throttle",
      hint: "Look on the river",
      meshName: "bkk-longtail",
    },
    {
      id: "temple-of-dawn",
      label: "Sunrise",
      hint: "The tallest point by the water",
      meshName: "bkk-dawn",
    },
    {
      id: "night-market",
      label: "Street food",
      hint: "Follow the lanterns",
      meshName: "bkk-market",
    },
    {
      id: "bkk-postcard",
      label: "Postcard",
      hint: "Take a picture home",
      meshName: "postcard",
    },
  ],
};
