import "./xray.css";

/** What the blueprint names, by its component in the repository */
const parts: [selector: string, name: string][] = [
  ["body > header > [data-sun]", "StatusBar"],
  ["body > header > :last-child", "Nav"],
  ['[data-tone="hero"] h1', "Hero"],
  [".hero-scene", "SceneLoader"],
  [".thread", "OrbitThread"],
  ['[data-tone="products"] dl', "NumbersStrip"],
  ['[aria-label^="WealthDash"]', "WealthDashStage"],
  ['[aria-label^="PlanFlip"]', "PlanFlipStage"],
  [".lead-card", "LeadNote"],
  [".page-band", "PageHeader"],
  [".start-card", "StartHere"],
  [".filter-bar", "NoteIndex"],
  [".facts", "Facts"],
  [".away-tile", "AwayTile"],
  [".arc-card", "Trajectory"],
  [".spine", "Timeline"],
  [".desk-form", "DeskForm"],
  [".station", "Station"],
  [".note-figure", "Figure"],
  [".rail", "ChapterRail"],
  [".summary", "TransmissionSummary"],
  [".reading-text", "ContentRenderer"],
  [".author-card", "AuthorCard"],
  [".next-card", "NextTransmission"],
  [".skyline", "Skyline"],
];

let stop: (() => void) | undefined;

/** Draws the page's own grid and components over it. Again, or Esc, ends it. */
export function toggleXray() {
  if (stop) return stop();

  const root = document.documentElement;
  const path = location.pathname;
  const layer = document.createElement("div");
  layer.className = "xray";
  // The same classes as every section, so these are the real columns
  layer.innerHTML = `<div class="xray-grid" aria-hidden="true"><div class="wrap grid-12">${'<i class="col-span-1"></i>'.repeat(12)}</div></div><div class="xray-parts" aria-hidden="true"></div>`;
  const end = document.createElement("button");
  end.type = "button";
  end.className = "xray-end";
  end.textContent = "Blueprint · Esc to close";
  layer.append(end);
  const boxes = layer.querySelector(".xray-parts")!;

  const draw = () => {
    boxes.replaceChildren(
      ...parts.flatMap(([selector, name]) =>
        [...document.querySelectorAll(selector)].flatMap((element) => {
          // The outermost only: inside a demo its name starts other labels too
          if (element.parentElement?.closest(selector)) return [];
          const { left, top, width, height } = element.getBoundingClientRect();
          if (!width || !height) return [];
          const box = document.createElement("div");
          box.style.cssText = `left:${left + scrollX}px;top:${top + scrollY}px;width:${width}px;height:${height}px`;
          const label = document.createElement("span");
          label.textContent = `<${name}/> ${Math.round(width)}×${Math.round(height)}`;
          box.append(label);
          return box;
        })
      )
    );
  };

  document.body.append(layer);
  root.dataset.xray = "";
  draw();
  // Demos and lazy parts still change the page's height
  const resized = new ResizeObserver(draw);
  resized.observe(document.body);
  const events = new AbortController();
  addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]"))
        stop?.();
    },
    { signal: events.signal }
  );
  end.addEventListener("click", () => stop?.());
  const left = setInterval(() => {
    if (location.pathname !== path) stop?.();
  }, 300);

  stop = () => {
    stop = undefined;
    clearInterval(left);
    events.abort();
    resized.disconnect();
    layer.remove();
    delete root.dataset.xray;
  };
}
