import { hourIn } from "@/lib/time";
import { home, station } from "@/site.config";

const LOST = `Signal lost — ${station}`;

/** The tab wears the light of the station: a pale icon by day, a dark one by night */
export function showIcon() {
  const [sunrise, sunset] = (
    document.querySelector<HTMLElement>("[data-sun]")?.dataset.sun ?? "7,19"
  )
    .split(",")
    .map(Number);
  const now = hourIn(home.timeZone);
  const href = `/favicon-${now >= sunrise && now < sunset ? "day" : "night"}.svg`;
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (icon && icon.getAttribute("href") !== href)
    icon.setAttribute("href", href);
}

/** Keeps the favicon light, sky, and tab-away title in sync with clean teardown. */
export function startPresence() {
  let title = "";
  const onVisibility = () => {
    if (document.hidden) {
      if (document.title !== LOST) title = document.title;
      document.title = LOST;
    } else {
      if (title && document.title === LOST) document.title = title;
      showIcon();
      window.paintSky?.();
    }
  };
  const onNavigate = () => {
    title = "";
    showIcon();
  };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("station:navigate", onNavigate);
  const timer = setInterval(() => {
    showIcon();
    window.paintSky?.();
  }, 5 * 60_000);
  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("station:navigate", onNavigate);
    clearInterval(timer);
  };
}
