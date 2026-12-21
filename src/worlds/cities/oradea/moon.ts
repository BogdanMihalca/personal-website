const MONTH = 29.530588853;
/** A new moon: 6 January 2000, 18:14 UTC */
const NEW = Date.UTC(2000, 0, 6, 18, 14) / 864e5;

/** Where the moon is on its way from new (0) over full (0.5) to new (1) */
export const moonPhase = (now = Date.now()) => {
  const months = (now / 864e5 - NEW) / MONTH;
  return months - Math.floor(months);
};

const NAMES = [
  "new moon",
  "waxing crescent",
  "first quarter",
  "waxing gibbous",
  "full moon",
  "waning gibbous",
  "last quarter",
  "waning crescent",
];

export const describeMoon = (phase = moonPhase()) => ({
  name: NAMES[Math.round(phase * 8) % 8],
  /** Percent of the disc that is lit */
  lit: Math.round((1 - Math.cos(phase * Math.PI * 2)) * 50),
});
