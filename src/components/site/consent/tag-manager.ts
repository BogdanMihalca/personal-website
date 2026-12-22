import { gtmId } from "@/site.config";
import { watchClicks } from "./clicks";
import { groups, type Choice } from "./storage";

type Layer = Window & { dataLayer?: unknown[] };

// Google reads the arguments object itself, not an array
const gtag: (...args: unknown[]) => void = function () {
  // eslint-disable-next-line prefer-rest-params
  (window as Layer).dataLayer?.push(arguments);
};

const states = (choice: Choice | null) =>
  Object.fromEntries(
    groups.flatMap(({ id, keys }) =>
      keys.map((key) => [key, choice?.[id] ? "granted" : "denied"])
    )
  );

function loadTagManager(choice: Choice) {
  const layer = ((window as Layer).dataLayer ??= []);
  gtag("consent", "default", {
    ...states(null),
    functionality_storage: "granted",
    security_storage: "granted",
  });
  // Before the start event: Google runs these in order, and a tag that needs a
  // yes is skipped for good if the answer only comes after that event
  gtag("consent", "update", states(choice));
  layer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
  document.head.append(script);
}

/** Removes Google cookies matching `pattern` after a visitor withdraws consent. */
function removeCookies(pattern: RegExp) {
  const parts = location.hostname.split(".");
  const domains = parts.map((_, i) => parts.slice(i).join("."));
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!pattern.test(name)) continue;
    document.cookie = `${name}=; path=/; max-age=0`;
    for (const domain of domains) {
      document.cookie = `${name}=; path=/; domain=${domain}; max-age=0`;
    }
  }
}

/** Loads Tag Manager on the first yes and tells it about every change. */
export function applyChoice(choice: Choice) {
  const loaded = !!(window as Layer).dataLayer;
  if (!loaded) {
    if (!Object.values(choice).some(Boolean)) return;
    loadTagManager(choice);
  } else gtag("consent", "update", states(choice));
  if (choice.analytics) watchClicks();
  if (!choice.analytics) removeCookies(/^_g(a|id|at)/);
  if (!choice.ads) removeCookies(/^_gcl/);
}
