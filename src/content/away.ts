/**
 * What the cards under "Away from the desk" say. The first two lines are yours
 * to fill in: null shows the general line below instead. Never invent one.
 */
export const away = {
  /** What is in the grinder, such as "Ethiopia Guji, washed · V60" */
  brew: "Nomad is the roaster I love. You'll find me at Primate or Saga." as
    string | null,
  /** Where training stands, such as "10K in 47:10 · building to a half" */
  training: "Always better by the sea. Sunrise or sunset, I'm not picky." as
    string | null,

  coffeeLine: "Morning coffee, then code.",
  trainingLine: "Strength work and long runs.",
  /** One per lap, then from the top */
  laps: [
    "Lap 1. This is fine.",
    "Lap 2. Who put a hill here?",
    "Lap 3. Negotiating with my legs.",
    "Lap 4. Runner's high, or low sugar.",
  ],
  /** One dry line per shot; after the last one the day starts over */
  shots: [
    "Shot 1. Boot sequence.",
    "Shot 2. Nominal.",
    "Shot 3. Typing audibly.",
    "Shot 4. Refactoring things that worked.",
    "Shot 5. Cut off. See you tomorrow.",
  ],
};
