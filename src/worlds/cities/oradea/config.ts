import { coffeePin, photoPin } from "../../core/pins";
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
  districts: [
    { name: "Old town", at: [-4, 6] },
    { name: "Riverside", at: [1.5, 1.5] },
    { name: "Piața Ferdinand", at: [-4, -6] },
    { name: "Cetate", at: [9.5, 4] },
    { name: "Rogerius", at: [-18, -7] },
  ],
  pins: [
    photoPin(
      "oradea",
      "piata-unirii",
      "Piața Unirii",
      "Old Town",
      [-5.2, 0.7, 6.4],
      {
        cameraOffset: [-2.3, 3.2, 9.2],
        summary:
          "City Hall on the left, Saint Ladislaus Church on the right, and King Ferdinand on his horse in front.",
      }
    ),
    photoPin(
      "oradea",
      "bishops-palace",
      "The Bishop’s Palace",
      "Piața Unirii",
      [-7.1, 1.6, 5.1],
      {
        cameraOffset: [9.5, 2.9, 1.0],
        summary:
          "The Greek Catholic Bishop’s Palace, with its roof back in place after the fire of 2018.",
      }
    ),
    photoPin(
      "oradea",
      "tower-view",
      "From the City Hall tower",
      "Piața Unirii",
      [-9.9, 4.6, 1.2],
      {
        summary:
          "The Ladislaus bridge, the Crișul Repede and the hills behind the town. The dome on the right is the Sion synagogue.",
        cameraOffset: [-7, 3.5, 6.5],
      }
    ),
    photoPin(
      "oradea",
      "river-sunset",
      "Sunset on the Crișul Repede",
      "Riverside",
      [0.6, 0.5, 0.8],
      {
        summary:
          "Looking down the river to the Ladislaus bridge, with City Hall and its tower behind it.",
        cameraOffset: [8.5, 3.2, 1.5],
      }
    ),
    photoPin(
      "oradea",
      "synagogue",
      "The Sion Synagogue",
      "Riverside",
      [2.5, 0.8, 2.5],
      {
        summary:
          "The dome of the Neolog synagogue in the evening sun, seen from across the river.",
        cameraOffset: [2.5, 3, -6.5],
      }
    ),
    photoPin(
      "oradea",
      "state-theatre",
      "The State Theatre",
      "Piața Regele Ferdinand",
      [-2.9, 0.8, -4.2],
      {
        cameraOffset: [1.9, 2.8, 9.4],
        summary:
          "Its name stands over the columns in two languages, Romanian and Hungarian.",
      }
    ),
    photoPin(
      "oradea",
      "basilica",
      "The Roman Catholic Basilica",
      "Șirul Canonicilor",
      [-9.6, 1.2, -10.3],
      {
        cameraOffset: [1, 2, 3.2],
        summary:
          "A Baroque cathedral, built between 1752 and 1780. It stands in its own park, north of the centre.",
      }
    ),
    photoPin(
      "oradea",
      "cathedral",
      "The Resurrection Cathedral",
      "Piața Emanuil Gojdu",
      [9.2, 1, 3.3],
      {
        cameraOffset: [-2, 2, 3.4],
        summary:
          "The new Orthodox cathedral, close to the citadel. It was consecrated in September 2020.",
      }
    ),
    photoPin(
      "oradea",
      "tram-line",
      "Pink sky after the rain",
      "Rogerius",
      [-19.9, 0.8, -7.6],
      {
        cameraOffset: [2.2, 2.6, 2],
        summary: "Wet asphalt and the last light on the blocks.",
      }
    ),
    photoPin(
      "oradea",
      "frost",
      "Frost in the square",
      "Rogerius",
      [-15.8, 1.1, -6.6],
      {
        cameraOffset: [1.6, 1.6, 2.6],
        summary: "Every branch is white, down to the last twig.",
      }
    ),
    coffeePin(
      "republicii-coffee",
      "cafe-republicii",
      "An espresso on Republicii",
      "Calea Republicii",
      [1.05, 0.9, -5.35],
      "Espresso",
      "Outside, with the whole street walking by"
    ),
    {
      id: "moon",
      category: "trivia",
      quiz: {
        question: "What does the ball in the church tower show?",
        options: [
          "The phase of the moon",
          "The next holiday",
          "Tomorrow’s weather",
        ],
        correctIndex: 0,
        explanation:
          "A mechanism behind the clock turns it once every moon month, about 29 and a half days. That is why people call it the Moon Church.",
      },
      title: "A clock for the moon",
      neighborhood: "Piața Unirii",
      position: [-0.2, 1.7, 9.5],
      // From the square, or one would only see the side of the tower
      cameraOffset: [-7.5, 2.4, 1.4],
      summary:
        "The church was built between 1784 and 1790. A ball in its tower, half black and half gold, turns with the phases of the moon.",
    },
    {
      id: "star",
      category: "trivia",
      quiz: {
        question: "Why is the citadel built as a star?",
        options: [
          "It looked good on maps",
          "To leave no blind corner",
          "To fit five churches",
        ],
        correctIndex: 1,
        explanation:
          "Cannon had made tall, round towers useless. Low bastions that cover each other were the Italian answer.",
      },
      title: "Why a star?",
      neighborhood: "Cetate",
      position: [9.4, 1.1, 5.8],
      summary:
        "The five bastions went up between 1569 and 1618. From each of them the guards could see along the walls of the next, so nobody found a blind corner.",
    },
    {
      id: "eagle",
      category: "trivia",
      quiz: {
        question: "What runs through the Black Eagle Palace?",
        options: ["A tram line", "A canal", "A passage with a glass roof"],
        correctIndex: 2,
        explanation:
          "The passage has three ways in, and the glass eagle that gives the palace its name.",
      },
      title: "Under stained glass",
      neighborhood: "Piața Unirii",
      position: [0.9, 1.9, 6.3],
      summary:
        "The Black Eagle Palace was built from 1907 to 1909. The glass passage runs through it from street to street.",
    },
    {
      id: "thermal",
      category: "trivia",
      quiz: {
        question: "What helps to heat the homes of Oradea?",
        options: [
          "Hot water from underground",
          "Steam from the river",
          "Mirrors on the hill",
        ],
        correctIndex: 0,
        explanation:
          "The city drills for it. When a new geothermal plant opened, it brought the share to about 15 percent of the heat made in Oradea.",
      },
      title: "Heat from below",
      neighborhood: "Aleea Ștrandului",
      position: [13.3, 1, -3.4],
      summary:
        "The same warm water fills the pools of the Nymphaea, on the north bank of the river. It is named after a water lily that grows in warm springs near the city.",
    },
    {
      id: "secession",
      category: "trivia",
      quiz: {
        question: "What did the Darvas–La Roche House become?",
        options: [
          "Romania’s first Art Nouveau museum",
          "A casino",
          "The post office",
        ],
        correctIndex: 0,
        explanation:
          "The Vágó brothers designed the house, which was finished around 1912. The museum opened there after the restoration of 2018 to 2020.",
      },
      title: "A house with its own museum",
      neighborhood: "Strada Iosif Vulcan",
      position: [-1.1, 1, -8.2],
      summary:
        "Oradea has so many houses in this style that it joined the Réseau Art Nouveau Network, with cities such as Brussels and Barcelona.",
    },
    {
      id: "theatre",
      category: "trivia",
      quiz: {
        question: "How long did it take to build the theatre?",
        options: ["Three months", "Fifteen months", "Nine years"],
        correctIndex: 1,
        explanation:
          "It opened in October 1900. Its architects, Fellner and Helmer of Vienna, had a lot of practice: they drew dozens of theatres across Europe.",
      },
      title: "Curtain up",
      neighborhood: "Piața Regele Ferdinand",
      position: [-5.7, 1.1, -5.4],
      summary:
        "The theatre closes the north end of the bridge, and the pedestrian street begins right behind it.",
    },
  ],
  easterEggs: [
    {
      id: "black-eagle",
      label: "Black Eagle glow",
      hint: "Glass that waits for the dark",
      meshName: "omr-black-eagle",
      note: "Amber, emerald and ruby. The passage opened in 1909, and its glass still has the best evening light in town.",
      requiresNight: true,
      sound: "glass",
    },
    {
      id: "moon-church",
      label: "Moon mechanism",
      hint: "One tower keeps an eye on the sky",
      meshName: "omr-moon-church",
      sound: "harp",
    },
    {
      id: "oradea-tram",
      label: "Tram #1",
      hint: "Red, white and in a hurry",
      meshName: "omr-tram-1",
      note: "Ding ding, and full speed across Piața Unirii. Mind the sparks.",
      sound: "bell",
    },
    {
      id: "citadel-lights",
      label: "Star fortress",
      hint: "A star on the ground",
      meshName: "omr-citadel",
      note: "Torches around five bastions. It took from 1569 to 1618 to finish the star.",
      sound: "spark",
    },
    {
      id: "ciuperca-sunset",
      label: "Ciuperca lookout",
      hint: "Climb the hill in the north-east when the sun is low",
      meshName: "omr-ciuperca-terrace",
      note: "The lamps lead all the way up. From the terrace one sees the whole town turn gold.",
      requiresNight: "dusk",
      sound: "harp",
    },
    {
      id: "code-camp",
      label: "First lines of code",
      hint: "Orange blocks in front of an old school",
      meshName: "omr-eminescu-college",
      note: "This is where kids wrote their first programs. When green flag clicked: say “Hello!”",
      sound: "typing",
    },
    {
      id: "republicii-coffee",
      label: "Republicii espresso",
      hint: "Steam over the pedestrian street",
      meshName: "omr-cafe-republicii",
      note: "Small cup, long conversation. No cars on this street, so take your time.",
      sound: "steam",
    },
    {
      id: "river-ducks",
      label: "Crișul Repede",
      hint: "Something swims under the green footbridge",
      meshName: "omr-bridge-intelectualilor",
      note: "The name means “the quick Criș”. The ducks took it personally.",
      sound: "splash",
    },
    {
      id: "clock-chime",
      label: "City Hall chime",
      hint: "The hands on the tower are right",
      meshName: "omr-city-hall",
      note: "The clock shows the time in Oradea right now. City Hall was finished in 1903.",
      sound: "bell",
    },
    {
      id: "thermal-lily",
      label: "Warm water",
      hint: "Steam by the river, even in July",
      meshName: "omr-springs",
      note: "The city sits on hot water. The baths are named after a water lily that grew in the warm springs near here. This one just opened.",
    },
    {
      id: "omr-kayak",
      label: "Down the river",
      hint: "Somebody left a seat free on the water",
      meshName: "omr-kayaks",
      note: "Hold on. The name of the river means “the quick Criș”.",
      sound: "paddle",
    },
    {
      id: "oradea-postcard",
      label: "Origin postcard",
      hint: "Take a picture home",
      meshName: "postcard",
      note: "Oradea as it is this minute, stamped with the star of the citadel.",
      sound: "chime",
    },
  ],
  instrument: "bells",
  clues: [
    {
      place: "Thermal baths",
      clue: "I am warm all year, and nobody lights a fire for me.",
      story:
        "The city sits on hot water. It fills the pools and heats homes, too.",
    },
    {
      place: "Moon Church",
      clue: "My tower keeps an eye on the moon.",
      story:
        "A ball in the tower, half black and half gold, turns once every moon month.",
    },
    {
      place: "Black Eagle Palace",
      clue: "Walk through me from street to street, under coloured glass.",
      story:
        "The palace was built from 1907 to 1909. The glass passage has three ways in.",
    },
    {
      place: "Oradea Citadel",
      clue: "I am a star, but I never left the ground.",
      story:
        "Five bastions, built between 1569 and 1618, so that no attacker found a blind corner.",
    },
    {
      place: "State Theatre",
      clue: "I was ready in fifteen months, and then the curtain went up.",
      story: "Fellner and Helmer of Vienna drew it. It opened in October 1900.",
    },
    {
      place: "Sinagoga Neologă Sion",
      clue: "My Moorish dome is mirrored in the river.",
      story:
        "Finished in 1878, to plans by the city’s own architect, David Busch.",
    },
    {
      place: "Gara Centrală",
      clue: "From me the rails run on to Hungary.",
      story:
        "The line to the west crosses the border and runs on to Püspökladány.",
    },
    {
      place: "Saint Nicholas Cathedral",
      clue: "The roof of my tower burned down twice.",
      story:
        "In 1836 and again in 1907. It stands on the west side of the square.",
    },
    {
      place: "Ciuperca Hill",
      clue: "My name means mushroom, and the whole town lies at my feet.",
      story: "Lamps lead up to the terrace. The best time is a clear evening.",
    },
    {
      place: "City Hall",
      clue: "Climb my tower, and mind the clock.",
      story: "Finished in 1903. The hands show the time in Oradea right now.",
    },
    {
      place: "Podul Intelectualilor",
      clue: "No cars on me, and ducks below me.",
      story: "The footbridge over the Crișul Repede, the “quick Criș”.",
    },
  ],
  soundscape: [
    { stem: "river", at: [-1, 0.4], level: 1 },
    { stem: "bells", at: [-3, 8], level: 0.6 },
    { stem: "cafe", at: [1.2, -6.4], level: 0.6 },
    { stem: "tram", at: [-8, 3], level: 0.8, follow: "omr-tram-1" },
    { stem: "birds", at: [-10, -1], level: 0.8, when: "day" },
  ],
};
