import type { StampIcon, WeatherCondition } from "../core/types";

/** One line, no colour: the stamp a finished city leaves in the passport */
const marks: Record<StampIcon, string> = {
  // A block of the Eixample with its courtyard
  octagon:
    "M22 8h20l14 14v20L42 56H22L8 42V22zM27 21h10l6 6v10l-6 6H27l-6-6V27z",
  // The five bastions of the citadel
  "star-fort":
    "M32 5l7.6 14.5 16.1 3-11.3 11.9 2.1 16.3L32 43.6 17.5 50.7l2.1-16.3L8.3 22.5l16.1-3zM32 25l5 3.6-1.900 5.900h-6.200L27 28.600z",
  // A temple spire over the river
  spire:
    "M32 4v8M32 12c-2 8-5 10-5 17h10c0-7-3-9-5-17zM24 29h16v7H24zM19 36h26v8H19zM13 44h38v8H13zM8 58q6-4 12 0t12 0 12 0 12 0",
  // A set rolling in under the sun
  wave: "M6 42c10 0 12-20 26-20 9 0 14 6 14 12 0 5-4 8-8 8-3 0-5-2-5-5M6 50h52M12 57h40M50 14a6 6 0 1 1-12 0 6 6 0 0 1 12 0z",
};

export function StampMark({ icon }: { icon: StampIcon }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      <path d={marks[icon]} />
    </svg>
  );
}

const CLOUD =
  "M7 18a3.6 3.6 0 0 1-.4-7.200 5 5 0 0 1 9.600-1A4.200 4.200 0 0 1 16.500 18z";
const SUN =
  "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M18.400 5.600l-1.100 1.100M6.700 17.300l-1.100 1.100";
const MOON =
  "M15.500 4.500a8 8 0 1 0 4.500 11.300 6.600 6.600 0 0 1-4.500-11.300z";

export function WeatherIcon({
  condition,
  isDay = true,
}: {
  condition: WeatherCondition;
  isDay?: boolean;
}) {
  const sky = isDay ? SUN : MOON;
  const paths: Record<WeatherCondition, string[]> = {
    clear: [sky],
    "partly-cloudy": [
      CLOUD,
      isDay
        ? "M16 3.500v1M20.500 7.500l-.8.500M12 4.300l.6.800"
        : "M19 4.500a3 3 0 1 0 2 4",
    ],
    overcast: [CLOUD],
    rain: [CLOUD, "M9 20l-.7 2M13 20l-.7 2M17 20l-.7 2"],
    storm: [CLOUD, "M12.500 14l-2 4h3l-2 4"],
    fog: ["M4 8h16M6 12h12M4 16h16"],
    snow: [CLOUD, "M9 21h.01M13 22h.01M17 21h.01"],
  };
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-[18px] shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {paths[condition].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const lines = {
  camera:
    "M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  check: "M5 12.500l4.500 4.500L19 7.500",
  close: "M6 6l12 12M18 6L6 18",
  left: "M14.500 5.500L8 12l6.500 6.500",
  right: "M9.500 5.500L16 12l-6.500 6.500",
  sound:
    "M4 9.500v5h3.500L12 18V6L7.500 9.500zM15.500 9q2.200 3 0 6M18 6.500q4 5.500 0 11",
  muted: "M4 9.500v5h3.500L12 18V6L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5",
  play: "M8 5.500v13l10.500-6.500z",
  pause: "M8.500 6v12M15.500 6v12",
  wireframe:
    "M12 3.500l7.500 4.250v8.500L12 20.500l-7.500-4.250v-8.500zM4.500 7.750L12 12l7.500-4.250M12 12v8.500",
  search: "M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5",
  photo: "M4 6h16v12H4zM4 15l4.500-4 4 3.500 3-2.500L20 15.500",
  coffee:
    "M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.500h2a2 2 0 0 1 0 4h-2M8 3.500v2M12 3.500v2",
  food: "M4 11h16a8 8 0 0 1-16 0zM8 7.500q-1.500-2 0-4M13 7.500q-1.500-2 0-4",
  trivia:
    "M9 9a3 3 0 1 1 4.300 2.700c-1 .500-1.300 1-1.300 2.300M12 17.500h.01",
  find: "M12 4.500a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM12 2v3.500M12 18.500V22M2 12h3.500M18.500 12H22",
  spot: "M12 21c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
};
export type IconName = keyof typeof lines;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-[18px] shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={lines[name]} />
    </svg>
  );
}
