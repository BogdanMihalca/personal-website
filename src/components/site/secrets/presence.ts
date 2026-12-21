import { home, station } from "@/site.config";

const LOST = `Signal lost — ${station}`;

/** The hour at the station, like 17.4 */
const hour = () => {
  const [hours, minutes] = new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format()
    .split(":")
    .map(Number);
  return hours + minutes / 60;
};

/** The tab wears the light of the station: a pale icon by day, a dark one by night */
export function showIcon() {
  const [sunrise, sunset] = (
    document.querySelector<HTMLElement>("[data-sun]")?.dataset.sun ?? "7,19"
  )
    .split(",")
    .map(Number);
  const now = hour();
  const href = `/favicon-${now >= sunrise && now < sunset ? "day" : "night"}.svg`;
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (icon && icon.getAttribute("href") !== href)
    icon.setAttribute("href", href);
}

let title = "";

/** Another tab is open: say so, and take the title back on return */
function onVisibility() {
  if (document.hidden) {
    if (document.title !== LOST) title = document.title;
    document.title = LOST;
  } else {
    if (title && document.title === LOST) document.title = title;
    showIcon();
    window.paintSky?.();
  }
}

document.addEventListener("visibilitychange", onVisibility);
setInterval(() => {
  showIcon();
  window.paintSky?.();
}, 5 * 60_000);
