import type { PinCategory } from "../core/types";

export type PinFilter = "all" | "photos" | "coffee" | "trivia" | "hide";

const filters: [PinFilter, string][] = [
  ["all", "All"],
  ["photos", "Photos"],
  ["coffee", "Coffee & Food"],
  ["trivia", "Trivia"],
  ["hide", "Hide"],
];

const shown: Record<PinFilter, PinCategory[]> = {
  all: ["photo", "coffee", "food", "trivia", "spot"],
  photos: ["photo"],
  coffee: ["coffee", "food"],
  trivia: ["trivia", "spot"],
  hide: [],
};
export const passes = (filter: PinFilter, category: PinCategory) =>
  shown[filter].includes(category);

interface Props {
  filter: PinFilter;
  onFilter: (filter: PinFilter) => void;
}

/** Which pins stand in the city */
export function PinFilterBar({ filter, onFilter }: Props) {
  return (
    <div
      role="group"
      aria-label="Pins on the map"
      className="hud-card hud-tabs"
    >
      {filters.map(([id, name]) => (
        <button
          key={id}
          type="button"
          aria-pressed={filter === id}
          onClick={() => onFilter(id)}
          className="hud-tab"
        >
          {name}
        </button>
      ))}
    </div>
  );
}
