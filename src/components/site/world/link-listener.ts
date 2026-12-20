import { enterWorld } from "./address";

/**
 * Opens #world/ links without a jump. Captured before lenis and Next.js see the
 * click. Where the 3D world can't run, they lead to the stories and photos.
 */
export function followWorldLinks(canRun: () => boolean, load: () => void) {
  const linkIn = (event: Event) =>
    (event.target as Element).closest?.<HTMLAnchorElement>(
      'a[href^="#world/"]'
    );
  const onClick = (event: MouseEvent) => {
    const link = linkIn(event);
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    event.stopPropagation();
    if (!canRun()) {
      document.getElementById("journey")?.scrollIntoView();
      return;
    }
    load();
    enterWorld(link.hash.slice("#world/".length));
  };
  const onNear = (event: Event) => {
    if (linkIn(event) && canRun()) load();
  };
  document.addEventListener("click", onClick, true);
  document.addEventListener("pointerover", onNear, { passive: true });
  document.addEventListener("focusin", onNear);
  return () => {
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("pointerover", onNear);
    document.removeEventListener("focusin", onNear);
  };
}
