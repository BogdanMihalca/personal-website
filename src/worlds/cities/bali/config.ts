import { cafePin, photoPin } from "../../core/pins";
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
  districts: [
    { name: "The highlands", at: [-6, -11.5] },
    { name: "Ubud", at: [-4.5, -3.5] },
    { name: "West coast", at: [-15.5, 1.8] },
    { name: "The south", at: [12.5, 2.6] },
    { name: "Nusa Penida", at: [19.5, 4.2] },
  ],
  pins: [
    {
      ...photoPin(
        "bali",
        "dreamland",
        "Dreamland Beach",
        "Bukit",
        [7.6, 0.6, 2.4],
        {
          summary:
            "The sand runs out at a cliff, and the houses climb the next headland.",
        }
      ),
      cameraOffset: [8.57, 2.86, 4.29],
    },
    {
      ...photoPin(
        "bali",
        "jatiluwih-dusk",
        "Jatiluwih at dusk",
        "Jatiluwih",
        [-17.4, 1.7, -9.8],
        {
          summary:
            "The last light over the terraces, with the mountains behind.",
        }
      ),
      cameraOffset: [6.97, 3.98, -5.97],
    },
    {
      ...photoPin(
        "bali",
        "jatiluwih-harvest",
        "Harvest time",
        "Jatiluwih",
        [-15.2, 1.9, -10.6],
        {
          summary: "Gold below, green above: the low fields ripen first.",
        }
      ),
      cameraOffset: [1.85, 3.25, 9.27],
    },
    {
      ...photoPin(
        "bali",
        "coffee-cherries",
        "Coffee on the branch",
        "Kintamani",
        [0.4, 3, -12.2],
        {
          summary:
            "Coffee grows in the cool hills. Each cherry turns red when it is ripe.",
        }
      ),
      cameraOffset: [2.68, 3.58, 8.94],
    },
    {
      ...photoPin(
        "bali",
        "sekumpul",
        "Sekumpul",
        "Buleleng",
        [-6.4, 2.4, -14.6],
        {
          summary: "Several falls come down one green wall into the same pool.",
        }
      ),
      cameraOffset: [3.98, 6.97, 5.97],
    },
    {
      ...photoPin(
        "bali",
        "ulun-danu",
        "Ulun Danu Beratan",
        "Bedugul",
        [-11.4, 3.3, -14.2],
        {
          summary:
            "The temple stands on the lake, with eleven roofs on its highest shrine.",
        }
      ),
      cameraOffset: [-3.98, 5.97, 6.97],
    },
    {
      ...photoPin("bali", "besakih", "Besakih", "Karangasem", [3.2, 2.7, -12], {
        summary:
          "The mother temple, on the slope of Mount Agung. The steps go up through a split gate.",
      }),
      cameraOffset: [-4.97, 3.48, 7.95],
    },
    {
      ...photoPin(
        "bali",
        "tegallalang",
        "Tegallalang in the morning",
        "Tegallalang",
        [-3.8, 1.3, -9.4],
        {
          summary: "The haze has not lifted yet from the valley.",
        }
      ),
      cameraOffset: [2.72, 3.18, 9.08],
    },
    {
      ...photoPin(
        "bali",
        "terrace-dawn",
        "First light",
        "Tegallalang",
        [-1.6, 2.5, -9.8],
        {
          summary: "The sun reaches the top fields before the bottom ones.",
        }
      ),
      cameraOffset: [-6.67, 3.33, 6.67],
    },
    {
      ...photoPin(
        "bali",
        "farmer",
        "On the terrace path",
        "Tegallalang",
        [-4.6, 0.7, -7.9],
        {
          summary: "Two baskets on a pole, and a sickle for the rice.",
        }
      ),
      cameraOffset: [4.32, 2.59, 8.64],
    },
    {
      ...photoPin(
        "bali",
        "jungle-lane",
        "Up the lane",
        "Ubud",
        [-9.6, 0.6, -6.4],
        {
          summary: "A road through banana and palm, on the way to the fields.",
        }
      ),
      cameraOffset: [9.21, 2.76, 2.76],
    },
    {
      ...photoPin(
        "bali",
        "village-dusk",
        "A village street at dusk",
        "Ubud",
        [-5, 0.6, -2.4],
        {
          summary:
            "The basket goes on the head, and the temple roofs go dark against the sky.",
        }
      ),
      cameraOffset: [8.48, 3.18, -4.24],
    },
    {
      ...photoPin(
        "bali",
        "la-brisa",
        "La Brisa",
        "Canggu",
        [-14.2, 0.9, -0.4],
        {
          summary:
            "A beach club built from old fishing boats, with nets for curtains.",
        }
      ),
      cameraOffset: [2.72, 3.18, -9.08],
    },
    {
      ...photoPin(
        "bali",
        "west-sunset",
        "Sunset on the west coast",
        "Canggu",
        [-16.4, 0.6, 0.6],
        {
          summary: "The wet sand keeps the sun twice.",
        }
      ),
      cameraOffset: [7.81, 2.79, -5.58],
    },
    {
      ...photoPin(
        "bali",
        "penida-harbour",
        "The boat back",
        "Nusa Penida",
        [17.8, 0.5, 2.6],
        {
          summary:
            "The fast boats leave from the harbour at Buyuk, with Bali across the strait.",
        }
      ),
      cameraOffset: [3.58, 2.68, 8.94],
    },
    {
      ...photoPin(
        "bali",
        "diamond-beach",
        "Diamond Beach",
        "Nusa Penida",
        [19.6, 0.9, 3.6],
        {
          summary:
            "A stair cut into the cliff is the only way down to the sand.",
        }
      ),
      cameraOffset: [7.16, 4.47, 5.37],
    },
    {
      ...photoPin(
        "bali",
        "boats-shade",
        "Lunch in the shade",
        "Nusa Penida",
        [18.4, 0.6, 4.6],
        {
          summary:
            "Boats on the reef, and the mountains of Bali across the water.",
        }
      ),
      cameraOffset: [2.76, 2.76, 9.21],
    },
    {
      ...photoPin(
        "bali",
        "turtle",
        "A green turtle",
        "Nusa Penida",
        [17.2, 0.2, 5.4],
        {
          summary: "Grazing on the reef, and in no hurry at all.",
        }
      ),
      cameraOffset: [0, 8, 6],
    },
    cafePin(
      "warung-coffee",
      "revolver",
      "Revolver Espresso",
      "Seminyak",
      [4.5, 1, 0.5],
      "Jl. Kayu Aya Gang 51, Seminyak, Bali 80361"
    ),
    cafePin(
      "warung-coffee",
      "seniman",
      "Seniman Coffee Studio",
      "Ubud",
      [-2.2, 1, -2.4],
      "Jl. Sri Wedari No. 5, Ubud, Bali"
    ),
    {
      id: "subak",
      category: "trivia",
      quiz: {
        question: "Who decides about the water in the terraces?",
        options: ["Each farmer alone", "The hotels", "The farmers together"],
        correctIndex: 2,
        explanation:
          "Farmers of one subak meet at water temples and agree on who floods the fields when. Shared timing also keeps pests down.",
      },
      title: "Water by agreement",
      neighborhood: "Jatiluwih",
      position: [-14.4, 0.9, -8.4],
      summary:
        "The farmers share the water of the terraces through the subak, a cooperative system from the 9th century. It has been a UNESCO World Heritage site since 2012.",
    },
    {
      id: "tanah-lot",
      category: "trivia",
      quiz: {
        question: "When can one walk over to Tanah Lot?",
        options: ["At low tide", "At full moon", "Never"],
        correctIndex: 0,
        explanation: "The rock is only an island when the sea is high.",
      },
      title: "A temple in the surf",
      neighborhood: "Tanah Lot",
      position: [-17.4, 0.9, 3.4],
      summary:
        "The priest Nirartha is said to have founded it in the 16th century. At low tide one can walk over.",
    },
    {
      id: "uluwatu",
      category: "spot",
      title: "The edge of the island",
      neighborhood: "Uluwatu",
      position: [14.6, 0.9, 2.6],
      summary:
        "The cliff is about 70 metres high. Down below is one of the best-known waves in Indonesia.",
    },
    {
      id: "nyepi",
      category: "trivia",
      quiz: {
        question: "What closes in Bali for the day of Nyepi?",
        options: ["Only the bars", "The schools", "Even the airport"],
        correctIndex: 2,
        explanation:
          "For 24 hours nobody works, travels or switches on a light. The evening before is the loud part: giant monsters called ogoh-ogoh are carried through the streets.",
      },
      title: "The day the island is silent",
      neighborhood: "Ubud",
      position: [2.4, 1, -1.5],
      summary:
        "Nyepi is the Balinese new year, and it begins at six in the morning with silence.",
    },
    {
      id: "monkeys",
      category: "trivia",
      quiz: {
        question: "What do the monkeys of Uluwatu do with stolen glasses?",
        options: [
          "They wear them",
          "They trade them for food",
          "They throw them into the sea",
        ],
        correctIndex: 1,
        explanation:
          "Researchers watched them for 273 days. The adults had learned to go for what people want back most, and to hold out for a better offer.",
      },
      title: "A fair trade",
      neighborhood: "Uluwatu",
      position: [10.1, 1.1, 4.4],
      summary: "The study appeared in 2021. So hold on to your phone.",
    },
    {
      id: "names",
      category: "trivia",
      quiz: {
        question: "Why are so many people in Bali called Wayan?",
        options: [
          "It means friend",
          "It is a name for the first child",
          "It is the name of a king",
        ],
        correctIndex: 1,
        explanation:
          "The second is often Made, the third Nyoman and the fourth Ketut. With the fifth child the names start again.",
      },
      title: "Hello, Wayan",
      neighborhood: "Tegallalang",
      position: [0.7, 1, -7.4],
      summary:
        "The names tell the order of birth, and they work for girls and boys.",
    },
    {
      id: "kecak",
      category: "trivia",
      quiz: {
        question: "Which instruments play for the kecak dance?",
        options: ["Drums and gongs", "None: a choir of men", "Bamboo flutes"],
        correctIndex: 1,
        explanation:
          "The circle chants “cak-cak-cak” and tells a story from the Ramayana.",
      },
      title: "An orchestra of voices",
      neighborhood: "Uluwatu",
      position: [16, 1.2, 2.6],
      cameraOffset: [-1.6, 2.8, 5],
      summary:
        "In the 1930s the dancer Wayan Limbak and the painter Walter Spies made it known far beyond Bali. Its roots are in an older trance ritual.",
    },
  ],
  easterEggs: [
    {
      id: "surf-set",
      label: "Catch a wave",
      hint: "Four people wait past the breakers",
      meshName: "dps-surfers",
      note: "Set! One long, glassy wave, and everybody is on it.",
      sound: "splash",
    },
    {
      id: "scooter-loop",
      label: "Scooter cruise",
      hint: "Two wheels and a surfboard",
      meshName: "dps-scooter",
      note: "Down the lane, past the palms, and straight to the beach.",
      sound: "swoosh",
    },
    {
      id: "rice-terrace-glow",
      label: "Tegallalang sunrise",
      hint: "Mirrors in the hills",
      meshName: "dps-rice-terraces",
      note: "Gold on every ledge, from the bottom of the valley to the top.",
      sound: "harp",
    },
    {
      id: "tanah-lot-tide",
      label: "Tanah Lot",
      hint: "A temple with wet feet",
      meshName: "dps-tanah-lot",
      note: "High tide. The temple has stood on its rock since the 16th century, spray and all.",
      sound: "splash",
    },
    {
      id: "bali-kites",
      label: "Wind kites",
      hint: "The tails are longer than the kites",
      meshName: "sky-kite-0",
      note: "Up, around and down again. They fly in the wind Bali has right now.",
      sound: "swoosh",
    },
    {
      id: "candi-bentar",
      label: "Split gate",
      hint: "One tower, cut in two",
      meshName: "dps-candi-bentar",
      note: "A candi bentar marks the way into a temple. Both halves mirror each other, with nothing above the path.",
      sound: "bell",
    },
    {
      id: "warung-coffee",
      label: "Island coffee",
      hint: "A roof of grass by the beach",
      meshName: "dps-warung",
      note: "Two cups: Revolver Espresso in Seminyak, and Seniman Coffee Studio in Ubud.",
      sound: "steam",
    },
    {
      id: "beach-bonfire",
      label: "Sunset bonfire",
      hint: "Beanbags in a circle",
      meshName: "dps-bonfire",
      note: "Another log, please. The fairy lights stay on until the last one leaves.",
      requiresNight: true,
      sound: "spark",
    },
    {
      id: "agung-mist",
      label: "Above the clouds",
      hint: "Something hides the top of the volcano",
      meshName: "dps-agung",
      note: "The ring opens. Up here the sun rises before the island wakes up.",
      sound: "chime",
    },
    {
      id: "kecak-circle",
      label: "Kecak",
      hint: "A choir on the cliff that waits for the sunset",
      meshName: "dps-kecak",
      note: "Cak-cak-cak! No instruments, only voices, around a fire. In white: Hanuman, the monkey general of the Ramayana.",
      requiresNight: "dusk",
    },
    {
      id: "nyepi",
      label: "Nyepi",
      hint: "The loudest night comes before the quietest day",
      meshName: "dps-ogoh-ogoh",
      note: "Noise first, then silence.",
    },
    {
      id: "bali-postcard",
      label: "Bali postcard",
      hint: "Take a picture home",
      meshName: "postcard",
      note: "Bali as it is this minute, stamped with a wave.",
      sound: "chime",
    },
  ],
  instrument: "gamelan",
  clues: [
    {
      place: "Ogoh-ogoh",
      clue: "I am a monster, and I am carried around once a year.",
      story: "On the evening before Nyepi, the day of silence.",
    },
    {
      place: "Mount Agung",
      clue: "I am the highest point of the island, and I like to wear a ring of clouds.",
      story:
        "The volcano is a little over 3,000 metres high. Hikes to the sunrise start at night.",
    },
    {
      place: "Tanah Lot",
      clue: "At low tide you can walk to me. At high tide you cannot.",
      story:
        "The priest Nirartha is said to have founded the temple in the 16th century.",
    },
    {
      place: "Uluwatu",
      clue: "I am a temple on a cliff, and my neighbours steal sunglasses.",
      story: "It stands about 70 metres above the sea.",
    },
    {
      place: "Split gate",
      clue: "I was cut down the middle, on purpose.",
      story:
        "A candi bentar. The two halves mirror each other, and there is no roof over the way in.",
    },
    {
      place: "Jatiluwih",
      clue: "I am the terraces in the west, where the farmers share one water.",
      story:
        "The subak system goes back to the 9th century and has been World Heritage since 2012.",
    },
    {
      place: "Surf shack",
      clue: "Soft boards for beginners, stories for free.",
      story: "The four surfers past the breakers rented here.",
    },
    {
      place: "Beach fire",
      clue: "By day I am a pile of wood under string lights.",
      story: "After dark there is a fire, and somebody left a guitar.",
    },
    {
      place: "Tegallalang",
      clue: "I am the terraces in the middle, just in front of the volcano.",
      story: "Every step is a field, and every field a mirror.",
    },
  ],
  soundscape: [
    { stem: "surf", at: [-6, 4], level: 1 },
    { stem: "cicadas", at: [-9, -8], level: 0.8 },
    { stem: "cafe", at: [-6.6, -0.6], level: 0.35 },
    { stem: "gamelan", at: [-3.4, -3.1], level: 1 },
    { stem: "birds", at: [2, -11], level: 0.5, when: "day" },
    { stem: "frogs", at: [-2.6, -8.6], level: 0.8, when: "night" },
  ],
};
