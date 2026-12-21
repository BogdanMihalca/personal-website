import "./legacy.css";

const SECONDS = 10;
let timer: ReturnType<typeof setTimeout> | undefined;
let events: AbortController | undefined;

function revertLegacy() {
  if (timer !== undefined) {
    clearTimeout(timer);
    timer = undefined;
  }
  events?.abort();
  events = undefined;
  delete document.documentElement.dataset.legacy;
  document
    .querySelectorAll(".legacy-badge")
    .forEach((element) => element.remove());
}

/** Puts the page in the colours of the old site for ten seconds. */
export function goLegacy() {
  if (timer !== undefined) return;
  const root = document.documentElement;
  const badge = document.createElement("p");
  badge.className = "legacy-badge";
  badge.setAttribute("role", "status");
  badge.textContent = `MBC_v1.0 · back to the present in ${SECONDS} s`;
  document.body.append(badge);
  root.dataset.legacy = "";
  events = new AbortController();
  addEventListener("station:navigate", revertLegacy, { signal: events.signal });
  addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]"))
        revertLegacy();
    },
    { signal: events.signal }
  );
  timer = setTimeout(revertLegacy, SECONDS * 1000);
}
