import { coffeePin, photoPin } from "../../core/pins";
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
    photoPin("bangkok", "wat-arun", "Wat Arun", "Thonburi", [1.2, 1, 6.7]),
    photoPin("bangkok", "river", "Chao Phraya", "Riverside", [4.6, 0.8, 3.9]),
    photoPin("bangkok", "market", "Night market", "Old town", [-10.7, 1, -7]),
    photoPin(
      "bangkok",
      "palace",
      "Grand Palace",
      "Phra Nakhon",
      [-10.6, 1, -2.2]
    ),
    {
      ...photoPin(
        "bangkok",
        "skybar",
        "The city from above",
        "Bang Rak",
        [8.2, 1.1, 0.5]
      ),
      cameraOffset: [4, 5, 9],
    },
    coffeePin(
      "bkk-coffee",
      "iced-coffee",
      "An iced coffee by the market",
      "Old town",
      [-16.8, 1.2, -3.8],
      "Oliang",
      "Black, sweet and over crushed ice"
    ),
    coffeePin(
      "bkk-coffee",
      "iced-tea",
      "An iced Thai tea",
      "Chinatown",
      [1.6, 1.2, 0.2],
      "Cha yen",
      "Orange, with condensed milk"
    ),
    {
      id: "porcelain",
      category: "trivia",
      quiz: {
        question: "What does the name Wat Arun mean?",
        options: ["Temple of Dawn", "Temple of the River", "Temple of Gold"],
        correctIndex: 0,
        explanation:
          "Aruna is the Hindu god of dawn. The first light catches the porcelain on the towers.",
      },
      title: "A temple of broken plates",
      neighborhood: "Thonburi",
      position: [-3.8, 1, 6.4],
      summary:
        "The towers of Wat Arun are covered with pieces of Chinese porcelain. Much of it came as ballast on trading ships.",
    },
    {
      id: "pixels",
      category: "trivia",
      quiz: {
        question: "What are the missing pixels of Mahanakhon?",
        options: ["Unfinished floors", "Terraces and balconies", "Billboards"],
        correctIndex: 1,
        explanation:
          "They wind around the tower like a ribbon, so many flats have open space high above the city.",
      },
      title: "The missing pixels",
      neighborhood: "Silom",
      position: [17.6, 1.2, -6.2],
      summary:
        "Mahanakhon is 314 metres tall and was finished in 2016. The gaps that wind around it are terraces and balconies.",
    },
    {
      id: "rama",
      category: "trivia",
      quiz: {
        question: "How many pylons carry the Rama VIII bridge?",
        options: ["One", "Two", "Four"],
        correctIndex: 0,
        explanation:
          "The cables on the river side pull against the ones on land, so a single pylon is enough.",
      },
      title: "One leg to stand on",
      neighborhood: "Rama VIII",
      position: [-18.9, 1.1, 2.6],
      summary:
        "The Rama VIII bridge opened in 2002. A single pylon on the Thonburi side carries the whole span, so the river stays free of piers.",
    },
    {
      id: "single-track",
      category: "trivia",
      quiz: {
        question: "Why do trains take turns at Saphan Taksin?",
        options: [
          "There is only one track",
          "The river is too windy",
          "Boats go first",
        ],
        correctIndex: 0,
        explanation:
          "The station sits between the two roads of the bridge, and there was room for a single track. One train waits until the other has left.",
      },
      title: "After you",
      neighborhood: "Sathorn",
      position: [17.1, 1, 0.6],
      summary:
        "Saphan Taksin is the only stop of the Skytrain right on the river. It was meant to be temporary, and it stayed.",
    },
  ],
  easterEggs: [
    {
      id: "bts-express",
      label: "BTS Skytrain",
      hint: "The fastest thing above the street",
      meshName: "bkk-bts",
      note: "Doors closing. This one is an express, and it is still on time.",
      sound: "chime",
    },
    {
      id: "night-market",
      label: "Night market",
      hint: "Tents that glow from below",
      meshName: "bkk-night-market",
      note: "Every wok is on. Mango sticky rice first, everything else after.",
      requiresNight: true,
      sound: "steam",
    },
    {
      id: "tuk-tuk-dash",
      label: "Tuk-tuk drift",
      hint: "Three wheels around the market",
      meshName: "bkk-tuktuk",
      note: "Pink light under the floor, and no brakes that anybody has seen.",
      sound: "swoosh",
    },
    {
      id: "mahanakhon-pulse",
      label: "SkyWalk",
      hint: "Pixels are missing up there",
      meshName: "bkk-mahanakhon",
      note: "Loading the last pixels, floor by floor, up to the glass floor at 314 metres.",
      requiresNight: true,
      sound: "chime",
    },
    {
      id: "longtail-wake",
      label: "Chao Phraya boat",
      hint: "Loud, long and colourful",
      meshName: "bkk-longtail",
      note: "Full throttle under the Rama VIII bridge. The engine once drove a truck.",
      sound: "splash",
    },
    {
      id: "wat-arun-gold",
      label: "Temple of Dawn",
      hint: "Come when the sun is low",
      meshName: "bkk-wat-arun",
      note: "Named after Aruna, the god of dawn. Its porcelain turns to gold at the other end of the day.",
      requiresNight: "dusk",
      sound: "bell",
    },
    {
      id: "skybar-toast",
      label: "Rooftop view",
      hint: "A golden dome, far up",
      meshName: "bkk-state-tower",
      note: "To the view! There is a photo pin on the roof for it.",
      sound: "chime",
    },
    {
      id: "monsoon-toggle",
      label: "Tropical downpour",
      hint: "Make it rain",
      meshName: "weather-rain",
      note: "Ten minutes of everything the sky has. Then the streets shine in neon.",
      requiresWeather: ["rain", "storm"],
      sound: "splash",
    },
    {
      id: "bkk-coffee",
      label: "Iced Thai brew",
      hint: "An orange umbrella with cold drinks",
      meshName: "bkk-coffee-cart",
      note: "Crushed ice up to the rim. The coffee pins say what to order.",
      sound: "steam",
    },
    {
      id: "bkk-postcard",
      label: "Bangkok postcard",
      hint: "Take a picture home",
      meshName: "postcard",
      note: "Bangkok as it is this minute, stamped with a temple spire.",
      sound: "chime",
    },
  ],
  soundscape: [
    { stem: "boats", at: [-5, 1], level: 0.9 },
    { stem: "market", at: [-13.5, -5], level: 1 },
    { stem: "river", at: [6, 3.5], level: 0.5 },
    { stem: "temple", at: [-1.2, 5.6], level: 0.8 },
    { stem: "khim", at: [-7.8, -3.1], level: 0.8 },
    { stem: "skytrain", at: [15, -0.1], level: 0.8, follow: "bkk-bts" },
    { stem: "tuktuk", at: [-11, -4], level: 0.7, follow: "bkk-tuktuk" },
  ],
};
