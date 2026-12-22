import { scrub } from "./scrub";
import { smoothWheel } from "./smooth-wheel";

const below = (element: Element) =>
  element.getBoundingClientRect().top > window.innerHeight;

/**
 * Shows [data-reveal] elements once as they scroll into view. Elements that are
 * already on screen are left alone, so nothing visible ever blinks out.
 */
function reveal() {
  // Everything above the screen counts as seen. Otherwise a jump past an
  // element (End key, a link to a heading) would leave it hidden for good.
  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter(
          (entry) =>
            entry.isIntersecting ||
            entry.boundingClientRect.top <= window.innerHeight
        )
        .forEach((entry, i) => {
          const element = entry.target as HTMLElement;
          element.style.setProperty("--reveal-delay", `${i * 30}ms`);
          element.dataset.reveal = "in";
          observer.unobserve(element);
        });
    },
    { rootMargin: "100000px 0px 0px 0px" }
  );
  for (const element of document.querySelectorAll<HTMLElement>(
    "[data-reveal]"
  )) {
    if (!below(element)) continue;
    element.dataset.reveal = "wait";
    observer.observe(element);
  }
  return () => {
    observer.disconnect();
    // Nobody is left to show the rest
    document
      .querySelectorAll<HTMLElement>('[data-reveal="wait"]')
      .forEach((element) => (element.dataset.reveal = "in"));
  };
}

const COUNT = 900; // milliseconds

/** Counts [data-count] figures up once, when they come into view. */
function countUp() {
  const frames = new Set<number>();
  const originals = new Map<Element, string>();
  const run = (element: Element) => {
    const text = element.textContent ?? "";
    const goal = Number(text.replaceAll(",", ""));
    if (!Number.isInteger(goal)) return;
    originals.set(element, text);
    // A year starts near itself, a distance like 1,689 at nothing
    const from = goal > 1000 && !text.includes(",") ? goal - 21 : 0;
    const start = performance.now();
    const step = (now: number) => {
      const share = Math.min(1, (now - start) / COUNT);
      const value = from + (goal - from) * (1 - (1 - share) ** 3);
      element.textContent =
        share < 1
          ? text.includes(",")
            ? Math.round(value).toLocaleString("en-GB")
            : String(Math.round(value))
          : text;
      if (share < 1) frames.add(requestAnimationFrame(step));
      else originals.delete(element);
    };
    step(start);
  };
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      run(target);
    }
  });
  document.querySelectorAll("[data-count]").forEach((element) => {
    if (below(element)) observer.observe(element);
  });
  return () => {
    observer.disconnect();
    frames.forEach(cancelAnimationFrame);
    originals.forEach((text, element) => {
      element.textContent = text;
    });
    originals.clear();
  };
}

/** The name on the home page plays along with a mouse */
function name() {
  const element = document.querySelector<HTMLElement>(".hero-name");
  if (!element || !matchMedia("(hover: hover) and (pointer: fine)").matches)
    return () => {};
  let stop: (() => void) | undefined;
  let left = false;
  import("./name-play")
    .then(({ playName }) => {
      if (!left) stop = playName(element);
    })
    .catch(() => {});
  return () => {
    left = true;
    stop?.();
  };
}

/** Starts every scroll effect of the page. Returns a function that stops them. */
export function startMotion() {
  const stops = [reveal(), countUp(), scrub(), smoothWheel(), name()];
  return () => stops.forEach((stop) => stop());
}
