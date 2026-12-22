import { cafePin, photoPin } from "../../core/pins";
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
  districts: [
    { name: "Old town", at: [-10, -2] },
    { name: "Chinatown", at: [1.5, -2.5] },
    { name: "The river", at: [1.5, 5] },
    { name: "Silom & Sathorn", at: [14.5, -4] },
  ],
  pins: [
    {
      ...photoPin(
        "bangkok",
        "wat-arun-sunset",
        "Wat Arun at sunset",
        "Thonburi",
        [-1.2, 1.6, 5.4],
        { summary: "The central prang lit gold, seen across the Chao Phraya." }
      ),
      cameraOffset: [0.0, 2.4, -9.7],
    },
    {
      ...photoPin(
        "bangkok",
        "chakri",
        "Chakri Maha Prasat",
        "Grand Palace",
        [-8.4, 1.6, -2.4],
        {
          summary:
            "The throne hall of the Grand Palace: a European body under a Thai roof.",
        }
      ),
      cameraOffset: [5.7, 2.9, 7.7],
    },
    {
      ...photoPin(
        "bangkok",
        "market-lane",
        "A lane of stalls",
        "Chinatown",
        [-0.4, 1, -0.8],
        {
          summary:
            "Clothes, sweets and a burger sign, in a lane a few steps wide.",
        }
      ),
      cameraOffset: [3.6, 2.8, -8.9],
    },
    {
      ...photoPin(
        "bangkok",
        "market-crowd",
        "Elbow to elbow",
        "Chinatown",
        [2.6, 1, -1],
        {
          summary: "A crowd under the signs, and bags with elephants for sale.",
        }
      ),
      cameraOffset: [-2.7, 2.9, -9.2],
    },
    {
      ...photoPin(
        "bangkok",
        "back-street",
        "Wires over a back street",
        "Old town",
        [-11.6, 1, -1.6],
        { summary: "A scooter, a parked car, and cables crossing the sky." }
      ),
      cameraOffset: [2.8, 2.3, 9.3],
    },
    {
      ...photoPin(
        "bangkok",
        "scala",
        "China Town Scala",
        "Chinatown",
        [0.8, 1.2, -3.6],
        {
          summary:
            "Neon over Yaowarat Road, and a green and yellow taxi in the traffic.",
        }
      ),
      cameraOffset: [2.8, 2.8, 9.2],
    },
    {
      ...photoPin(
        "bangkok",
        "tuktuks",
        "Tuk-tuks at night",
        "Chinatown",
        [3.4, 1, -2.4],
        { summary: "A row of tuk-tuks waiting under the Chinese signs." }
      ),
      cameraOffset: [-9.2, 2.8, -2.8],
    },
    {
      ...photoPin(
        "bangkok",
        "river-ferry",
        "A ferry on the Chao Phraya",
        "Riverside",
        [5.5, 0.8, 3.6],
        { summary: "Boats on the river, and the Mahanakhon on the skyline." }
      ),
      cameraOffset: [-6.0, 2.9, 7.5],
    },
    {
      ...photoPin(
        "bangkok",
        "song-phra-wires",
        "One pole, many cables",
        "Bang Rak",
        [11.4, 1.1, -4.6],
        {
          summary:
            "More cables than anyone could count. The sign below says Soi Song Phra.",
        }
      ),
      cameraOffset: [4.8, 3.3, 8.1],
    },
    {
      ...photoPin(
        "bangkok",
        "bts",
        "The Skytrain pulls in",
        "On the Silom line",
        [15, 1.9, -1.6],
        {
          summary: "A BTS train coming into the station, under the steel roof.",
        }
      ),
      cameraOffset: [1.4, 2.4, 9.6],
    },
    {
      ...photoPin(
        "bangkok",
        "mahanakhon",
        "King Power Mahanakhon",
        "Silom",
        [13.8, 3, -6.6],
        {
          summary:
            "The pixelated tower, from the street below. It is 314 metres tall.",
        }
      ),
      cameraOffset: [-5.0, 4.5, 7.4],
    },
    {
      ...photoPin(
        "bangkok",
        "under-skytrain",
        "Under the Skytrain",
        "Sathorn",
        [16.6, 1.2, -9.6],
        {
          summary:
            "A train on the viaduct over the canal, and the AIA tower ahead.",
        }
      ),
      cameraOffset: [2.3, 2.8, -9.3],
    },
    {
      ...photoPin(
        "bangkok",
        "river-sunset",
        "The river at sunset",
        "Bang Rak",
        [6.5, 1.5, 1.2],
        {
          summary:
            "The Chao Phraya bends through the city, and Wat Arun glows up the river.",
        }
      ),
      cameraOffset: [7.0, 5.7, -7.6],
    },
    {
      ...photoPin(
        "bangkok",
        "sam-yan",
        "North over Sam Yan",
        "Sam Yan",
        [3, 1.2, -9],
        {
          summary:
            "Samyan Mitrtown below, and a road running north between the trees.",
        }
      ),
      cameraOffset: [9.0, 6.7, 4.3],
    },
    cafePin(
      "bkk-coffee",
      "old-town-cafe",
      "Old Town Cafe",
      "Phra Nakhon",
      [-3.5, 1.2, -4.6],
      "130/12 Wang Burapha Phirom, Phra Nakhon, Bangkok"
    ),
    cafePin(
      "bkk-coffee",
      "coffee-room",
      "Coffee Room Yaowarat",
      "Chinatown",
      [2.1, 1.2, -4.2],
      "206–208 Yaowarat Road, Samphanthawong, Bangkok 10100"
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
    {
      id: "long-name",
      category: "trivia",
      quiz: {
        question: "How many letters does Bangkok’s full name have?",
        options: ["28", "96", "168"],
        correctIndex: 2,
        explanation:
          "Guinness lists it as the longest place name in the world. In daily life people say Krung Thep, the city of angels.",
      },
      title: "A name to run out of breath",
      neighborhood: "Rattanakosin",
      position: [-10.9, 1, -1.9],
      summary:
        "The full name is a small poem from the days when the city became the capital in 1782.",
    },
    {
      id: "giant-swing",
      category: "trivia",
      quiz: {
        question: "What did the riders of the Giant Swing try to catch?",
        options: [
          "A bird",
          "A purse of coins, with their teeth",
          "The king’s hat",
        ],
        correctIndex: 1,
        explanation:
          "It hung from a tall pole. The ceremony was stopped in 1935, after people had been hurt and killed.",
      },
      title: "Higher than a house",
      neighborhood: "Phra Nakhon",
      position: [-3.1, 1.2, -8.4],
      summary:
        "Today’s red frame is made of teak and was set up again in 2007. Nobody swings on it any more.",
    },
    {
      id: "lizards",
      category: "trivia",
      quiz: {
        question: "Who lives in the ponds of Lumphini Park?",
        options: ["Crocodiles", "Water monitors", "Otters"],
        correctIndex: 1,
        explanation:
          "In 2016 the park counted about 400 of these lizards. They swim, climb and mostly ignore the joggers.",
      },
      title: "The other joggers",
      neighborhood: "Lumphini Park",
      position: [10.9, 1, -12.6],
      summary:
        "Lumphini was Bangkok’s first public park. Its water monitors can grow longer than two metres.",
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
      sound: "glass",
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
      note: "Two cups: Old Town Cafe near the palace, and Coffee Room on Yaowarat Road.",
      sound: "steam",
    },
    {
      id: "giant-swing",
      label: "Giant Swing",
      hint: "Red, tall, and closed since 1935",
      meshName: "bkk-giant-swing",
      note: "Caught it! Teams swung up here to grab a purse of coins with their teeth. It was stopped in 1935, after people had been hurt and killed.",
    },
    {
      id: "lumphini-lizard",
      label: "The other swimmer",
      hint: "It is not a log, and it lives in the park",
      meshName: "bkk-lizard",
      note: "A water monitor. In 2016 the park counted about 400 of them. They have right of way.",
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
  instrument: "khim",
  clues: [
    {
      place: "Giant Swing",
      clue: "Nobody has been on me since 1935.",
      story: "Teams used to swing for a purse of coins.",
    },
    {
      place: "Wat Pho",
      clue: "Somebody 46 metres long is lying down inside me.",
      story:
        "The reclining Buddha. The soles of its feet show 108 signs in mother-of-pearl.",
    },
    {
      place: "Wat Arun",
      clue: "I am named after the dawn, and I wear broken porcelain.",
      story: "Much of it came as ballast on Chinese trading ships.",
    },
    {
      place: "Grand Palace",
      clue: "I am as old as the capital, and my roofs are gold.",
      story:
        "Founded in 1782. The kings lived and ruled here for about 150 years.",
    },
    {
      place: "King Power Mahanakhon",
      clue: "I am a tower with missing pixels.",
      story:
        "The gaps are terraces and balconies. On top, 314 metres up, one can stand on glass.",
    },
    {
      place: "State Tower",
      clue: "My bar is under a golden dome.",
      story: "It stands where Silom meets the river. Look for the gold.",
    },
    {
      place: "ICONSIAM",
      clue: "I keep a floating market indoors.",
      story:
        "SookSiam, on the ground floor, has food and crafts from all 77 provinces.",
    },
    {
      place: "Rama VIII Bridge",
      clue: "I stand on one leg.",
      story:
        "A single pylon on the Thonburi side carries the whole span, so the river stays free.",
    },
    {
      place: "Night market",
      clue: "Come to my tents hungry.",
      story: "Mango sticky rice first, everything else after.",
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
