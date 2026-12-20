import "./legacy.css";

const SECONDS = 10;
let running = false;

/** Puts the page in the colours of the old site for ten seconds. */
export function goLegacy() {
  if (running) return;
  running = true;
  const root = document.documentElement;
  const badge = document.createElement("p");
  badge.className = "legacy-badge";
  badge.setAttribute("role", "status");
  badge.textContent = `MBC_v1.0 · back to the present in ${SECONDS} s`;
  document.body.append(badge);
  root.dataset.legacy = "";
  setTimeout(() => {
    delete root.dataset.legacy;
    badge.remove();
    running = false;
  }, SECONDS * 1000);
}
