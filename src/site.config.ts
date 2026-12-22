/** The one place that knows where home is. Change it here and rebuild. */
export const home = {
  city: "Barcelona",
  code: "BCN", // status bar label: GS-BCN
  country: "ES",
  lat: 41.3874,
  lon: 2.1686,
  timeZone: "Europe/Madrid",
  previousCities: [{ city: "Oradea", lat: 47.0465, lon: 21.9189 }], // About only
  scene: {
    /** Landmark pack; posters live in public/hero/<pack>-*. Null: no landmarks. */
    pack: "barcelona" as string | null,
    summary:
      "An architectural model of Barcelona seen from the sea: the Eixample grid with its terracotta roofs, Sagrada Família, Torre Glòries, Montjuïc, the Collserola hills with Tibidabo, Hotel W and the beach, Port Vell with the Columbus column, the cargo port and the airport. A red cable car crosses the harbour, people walk along the sea, a plane takes off over the sea, birds circle above and the ISS crosses the sky. The light and the weather are those of the city right now.",
  },
};

export const person = {
  firstName: "Bogdan",
  lastName: "Mihalca",
  name: "Bogdan Mihalca",
  role: "Full-stack product engineer",
  email: "contact@bogdanmihalca.com",
  shippingSince: 2021,
  languages: ["EN", "RO", "ES"],
  linkedin: "https://www.linkedin.com/in/bogdan-mihalca-76b2b7b3/",
  github: "https://github.com/BogdanMihalca",
  /** A file in public/, about 800 x 1000 px. Null: a frame says it is missing. */
  portrait: {
    src: "/images/bogdan-portrait.jpg",
    alt: "Bogdan Mihalca smiling outdoors",
    width: 896,
    height: 1120,
  },
  instagram: "https://www.instagram.com/mihalcabogdan/",
  /** Your profile, such as "https://www.strava.com/athletes/…". Null: no link. */
  strava: "https://www.strava.com/athletes/174554669" as string | null,
};

/** Google Tag Manager. Loads only after a visitor allows it. Null: never. */
export const gtmId: string | null = "GTM-WW7NBMHC";
/** The Analytics property inside that container. Events have to name it. */
export const analyticsId = "G-YKW7XKDQ0L";

/** The note that leads the Writing section on the home page, by slug. */
export const leadNote = "a-practical-social-contract-for-an-aiintensive-world";

/** Views are shown on a note once there are this many. */
export const minViewsShown = 25;

/** "Products live" count is shown in the home strip once there are this many. */
export const minProductsShown = 3;

export const siteUrl = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://bogdanmihalca.com"
).replace(/\/$/, "");

export const station = `GS-${home.code}`;

const axis = (value: number, positive: string, negative: string) =>
  `${Math.abs(value).toFixed(2)}°${value >= 0 ? positive : negative}`;

export const coordinates = `${axis(home.lat, "N", "S")} ${axis(home.lon, "E", "W")}`;
