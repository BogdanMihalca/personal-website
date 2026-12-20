import { scrub } from "./scrub";
import { smoothWheel } from "./smooth-wheel";

const below = (element: Element) =>
  element.getBoundingClientRect().top > window.innerHeight;

/**
 * Shows [data-reveal] elements once as they scroll into view. Elements that are
 * already on screen are left alone, so nothing visible ever blinks out.
 */
function reveal() {
  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry, i) => {
        const element = entry.target as HTMLElement;
        element.style.setProperty("--reveal-delay", `${i * 30}ms`);
        element.dataset.reveal = "in";
        observer.unobserve(element);
      });
  });
  for (const element of document.querySelectorAll<HTMLElement>(
    "[data-reveal]"
  )) {
    if (!below(element)) continue;
    element.dataset.reveal = "wait";
    observer.observe(element);
  }
  return () => observer.disconnect();
}

const COUNT = 900; // milliseconds

/** Counts [data-count] figures up once, when they come into view. */
function countUp() {
  const frames = new Set<number>();
  const run = (element: Element) => {
    const goal = Number(element.textContent);
    if (!Number.isInteger(goal)) return;
    const from = goal > 1000 ? goal - 21 : 0; // a year starts near itself
    const start = performance.now();
    const step = (now: number) => {
      const share = Math.min(1, (now - start) / COUNT);
      const value = from + (goal - from) * (1 - (1 - share) ** 3);
      element.textContent = String(Math.round(value));
      if (share < 1) frames.add(requestAnimationFrame(step));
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
  };
}

/** Starts every scroll effect of the page. Returns a function that stops them. */
export function startMotion() {
  const stops = [reveal(), countUp(), scrub(), smoothWheel()];
  return () => stops.forEach((stop) => stop());
}
