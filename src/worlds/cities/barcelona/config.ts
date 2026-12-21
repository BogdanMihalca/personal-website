import { coffeePin as coffee, photoPin } from "../../core/pins";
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
      [1.1, 0.9, 1.05]
    ),
    photoPin("barcelona", "port", "Port Vell", "Port Vell", [-7.1, 0.9, 1.9]),
    photoPin(
      "barcelona",
      "eixample",
      "Eixample",
      "Dreta de l’Eixample",
      [9.9, 1.5, -6.4]
    ),
    photoPin(
      "barcelona",
      "montjuic",
      "Montjuïc",
      "Montjuïc",
      [-14.7, 1.2, 0.9]
    ),
    photoPin(
      "barcelona",
      "tibidabo",
      "Tibidabo",
      "Collserola",
      [-3.3, 1.3, -14.2]
    ),
    coffee(
      "caffeine-bcn",
      "cafe-raval",
      "A coffee in the Raval",
      "El Raval",
      [-11.7, 0.9, -3.8],
      "Cortado",
      "Medium roast, short and strong"
    ),
    coffee(
      "caffeine-bcn",
      "cafe-born",
      "A coffee in the Born",
      "El Born",
      [-3.9, 0.9, -2.5],
      "Flat white",
      "Light roast, fruity"
    ),
    coffee(
      "caffeine-bcn",
      "cafe-eixample",
      "A coffee in the Eixample",
      "L’Eixample",
      [-1.3, 0.9, -7.9],
      "Filter coffee",
      "Light roast, no sugar"
    ),
    {
      id: "peix",
      category: "trivia",
      quiz: {
        question: "What was Frank Gehry’s fish designed with?",
        options: [
          "Wax and wire models only",
          "Software made for aircraft",
          "A drawing by Gaudí",
        ],
        correctIndex: 1,
        explanation:
          "The office used CATIA, a program for building planes. The same way of working later led to the Guggenheim in Bilbao.",
      },
      title: "A fish drawn by a computer",
      neighborhood: "Port Olímpic",
      // Beside the fish, which has the sun for itself
      position: [4.05, 0.9, 0.75],
      summary:
        "Frank Gehry’s office drew the Peix with aircraft design software. It stood ready for the Olympic summer of 1992.",
    },
    {
      id: "octagons",
      category: "trivia",
      quiz: {
        question: "Why does the Eixample have cut corners?",
        options: [
          "To let trams turn",
          "To save on bricks",
          "To keep the wind out",
        ],
        correctIndex: 0,
        explanation:
          "Cerdà expected steam trams at every crossing and gave them room to turn. Today the space goes to terraces and parked scooters.",
      },
      title: "Why the corners are cut",
      neighborhood: "L’Eixample",
      position: [12.6, 1.3, -5.4],
      summary:
        "Ildefons Cerdà planned the blocks in 1859 with chamfered corners, so that trams could turn and every crossing became a small square.",
    },
    {
      id: "diagonal",
      category: "trivia",
      quiz: {
        question: "Where does Avinguda Diagonal run?",
        options: [
          "Along the beach",
          "Up to Tibidabo",
          "From the sea to the west side",
        ],
        correctIndex: 2,
        explanation:
          "It starts by the sea at the Fòrum and leaves the city at Pedralbes. The grid itself is turned by about 45 degrees, so that every flat gets some sun.",
      },
      title: "The line that breaks the grid",
      neighborhood: "Avinguda Diagonal",
      position: [12.6, 1.2, -1.1],
      summary:
        "Avinguda Diagonal is about eleven kilometres long. Cerdà drew it straight through his own grid, and every crossing with it became an odd corner.",
    },
    {
      id: "estel",
      category: "trivia",
      quiz: {
        question: "How big was a “quart de casa”, the classic flat here?",
        options: ["About 35 m²", "About 80 m²", "About 120 m²"],
        correctIndex: 0,
        explanation:
          "The houses of La Barceloneta were divided in two, and later into four. A quarter of a house became the home of a whole family of fishermen or dockers.",
      },
      title: "Four rooms on the sand",
      neighborhood: "Platja de Sant Miquel",
      position: [-1.35, 0.8, 1.6],
      summary:
        "Rebecca Horn set up L’Estel ferit in 1992: four stacked, leaning cubes, ten metres high, in memory of the old quarter by the sea.",
    },
    {
      id: "camp-nou",
      category: "trivia",
      quiz: {
        question: "What will be played here on 2 June 2029?",
        options: [
          "The Champions League final",
          "The World Cup final",
          "The first Clásico under a roof",
        ],
        correctIndex: 0,
        explanation:
          "UEFA chose the stadium in September 2026. By then it should have its roof and about 105,000 seats.",
      },
      title: "A stadium in two times",
      neighborhood: "Les Corts",
      position: [-21.6, 1.3, -5.6],
      summary:
        "Since March 2026 the rebuilt lower tiers may hold 62,652 people. Click the stadium to lower the roof that is still to come.",
    },
    {
      id: "bunkers",
      category: "spot",
      title: "Bunkers del Carmel",
      neighborhood: "El Carmel",
      position: [6.3, 1, -9.9],
      summary:
        "Anti-aircraft guns stood here in the Civil War. Today people bring a picnic and look at the whole city.",
    },
    {
      id: "castells",
      category: "trivia",
      quiz: {
        question: "Who climbs to the very top of a castell?",
        options: ["The strongest adult", "A child", "The mayor"],
        correctIndex: 1,
        explanation:
          "The enxaneta, a child in a helmet, climbs over everybody, raises a hand, and only then is the tower complete.",
      },
      title: "A tower made of people",
      neighborhood: "Barri Gòtic",
      position: [-9.5, 1.1, -1.5],
      cameraOffset: [1.6, 3, 5.6],
      summary:
        "Castells have been on UNESCO’s list of living heritage since 2010. The tallest reach ten levels.",
    },
    {
      id: "park-guell",
      category: "trivia",
      quiz: {
        question: "What was Park Güell meant to be?",
        options: ["A housing estate", "A zoo", "A cemetery"],
        correctIndex: 0,
        explanation:
          "Sixty houses were planned and only two were built. Work stopped in 1914, and in 1926 it became a public park.",
      },
      title: "The estate nobody wanted",
      neighborhood: "Park Güell",
      position: [-0.6, 1.6, -11],
      summary:
        "Gaudí’s failed building project has been a UNESCO World Heritage Site since 1984.",
    },
  ],
  easterEggs: [
    {
      id: "light-show",
      label: "Torre Glòries",
      hint: "The tower knows three shows",
      meshName: "bcn-torre-glories",
      sound: "chime",
    },
    {
      id: "10k-run",
      label: "10K",
      hint: "Someone is in a hurry by the sea",
      meshName: "bcn-runner",
      note: "Off along the promenade, with the palms leaning in. Ten kilometres, sea on one side.",
      sound: "swoosh",
    },
    {
      id: "caffeine-bcn",
      label: "Caffeine",
      hint: "Follow the steam",
      meshName: "bcn-cafe-born",
      note: "Fresh in the Raval, the Born and the Eixample. The coffee pins say what to order.",
      sound: "steam",
    },
    {
      id: "still-building",
      label: "Still building",
      hint: "The crane has been busy for a while",
      meshName: "bcn-sagrada-familia",
      note: "The first stone was laid on 19 March 1882. The crane is still moving them.",
      sound: "bell",
    },
    {
      id: "magic-fountain",
      label: "Font Màgica",
      hint: "Water and light below Montjuïc",
      meshName: "bcn-font-magica",
      note: "It has danced since the World Exposition of 1929.",
      requiresNight: true,
      sound: "splash",
    },
    {
      id: "red-cabin",
      label: "Red cabin",
      hint: "Look up over the port",
      meshName: "bcn-cabin",
      note: "All aboard. This cable car has crossed the harbour since 1931.",
      sound: "swoosh",
    },
    {
      id: "firefly",
      label: "Cuca de Llum",
      hint: "A firefly climbs the hill",
      meshName: "bcn-cuca-de-llum",
      note: "Its name means firefly. It took over in 2021 from Spain’s first funicular, which had been climbing Tibidabo since 1901.",
      sound: "train",
    },
    {
      id: "port-ops",
      label: "Port shift",
      hint: "One more container",
      meshName: "bcn-port",
      note: "Hoisted, swung and shipped. No Dockerfile was involved.",
      sound: "horn",
    },
    {
      id: "contact-iss",
      label: "Ground Station",
      hint: "Something passes overhead",
      meshName: "iss-station",
      note: "Contact. The orbit lights up and the ground station answers.",
      sound: "chime",
    },
    {
      id: "barrel-roll",
      label: "El Prat takeoff",
      hint: "Tap a departing plane",
      meshName: "air-departure",
      note: "A full roll over the sea. Please keep your seat belts fastened.",
      sound: "swoosh",
    },
    {
      id: "castell",
      label: "Castell",
      hint: "Everybody is a stair",
      meshName: "bcn-castellers",
      note: "Four by four, then two, then one, and then a child who raises a hand. “Força, equilibri, valor i seny”: strength, balance, courage and common sense.",
    },
    {
      id: "park-guell-dragon",
      label: "The dragon",
      hint: "Broken tiles at the foot of the hills",
      meshName: "bcn-dragon",
      note: "Its skin is trencadís, a mosaic of broken tiles. It has been spouting water at the gate of Park Güell for more than a hundred years.",
    },
    {
      id: "bcn-postcard",
      label: "Postcard",
      hint: "Take a picture home",
      meshName: "postcard",
      note: "Barcelona as it is this minute, stamped with an Eixample block.",
      sound: "chime",
    },
  ],
  clues: [
    {
      place: "The dragon of Park Güell",
      clue: "I guard some stairs, and I am made of broken tiles.",
      story: "The mosaic is called trencadís.",
    },
    {
      place: "Castellers",
      clue: "I am a tower without a single brick.",
      story: "Castells are built of people, and the highest have ten levels.",
    },
    {
      place: "Barcelona Cathedral",
      clue: "Thirteen white geese live in my cloister.",
      story:
        "By tradition there is one for every year of Saint Eulàlia’s life.",
    },
    {
      place: "Sagrada Família",
      clue: "My first stone was laid in 1882, and the crane is still here.",
      story: "The first stone was laid on 19 March 1882.",
    },
    {
      place: "Hotel W",
      clue: "Everybody calls me the Sail.",
      story: "Ricardo Bofill drew it. In Barcelona it is the Hotel Vela.",
    },
    {
      place: "Peix d’Or",
      clue: "I am a fish, and I was drawn with software for aircraft.",
      story: "By Frank Gehry’s office, for the Olympic summer of 1992.",
    },
    {
      place: "Columbus",
      clue: "I have been pointing out to sea since 1888.",
      story: "The lift inside the column was the first in Barcelona.",
    },
    {
      place: "Bunkers del Carmel",
      clue: "People call me bunkers, but I never was one.",
      story:
        "Four anti-aircraft guns stood here from 1938. Today people come for the view.",
    },
    {
      place: "Tibidabo",
      clue: "I am the top of the hills, with a Ferris wheel next to a church.",
      story: "512 metres up. The amusement park opened in 1901.",
    },
    {
      place: "Cuca de Llum",
      clue: "I am named after a firefly, and I climb a hill all day.",
      story: "The funicular to Tibidabo. The first one opened in 1901.",
    },
    {
      place: "Avió del Tibidabo",
      clue: "I am a red plane that has only ever flown in circles.",
      story: "It has turned above the city since 1928.",
    },
    {
      place: "Arc de Triomf",
      clue: "I look like a victory arch, but there was no battle.",
      story:
        "Josep Vilaseca built it as the entrance to the exposition of 1888.",
    },
    {
      place: "Parc del Fòrum",
      clue: "My roof makes electricity.",
      story: "The pergola carries 2,668 solar modules.",
    },
    {
      place: "Montjuïc",
      clue: "I helped to measure the metre.",
      story:
        "In the 1790s Pierre Méchain used the castle as the southern end of the line from Dunkirk.",
    },
    {
      place: "Mercat de la Barceloneta",
      clue: "Iron and glass, and under it breakfast.",
      story:
        "The quarter’s market since the 1880s, with 180 solar panels on its roof.",
    },
  ],
  soundscape: [
    { stem: "waves", at: [2, 4], level: 1 },
    { stem: "waves", at: [-12, 5], level: 0.6 },
    { stem: "cafe", at: [-8, -2.8], level: 0.7 },
    { stem: "bells", at: [2, -6], level: 0.4 },
    { stem: "gulls", at: [-7.5, 2], level: 0.8, when: "day" },
  ],
};
