import { cityOfLink, enterWorld } from "./address";

/**
 * Opens links into the world without a page load. Captured before lenis and
 * Next.js see the click. Without WebGL there is no world, and they stay quiet.
 */
export function followWorldLinks(canRun: () => boolean, load: () => void) {
  const cityAt = (event: Event) => {
    const link = (event.target as Element).closest?.<HTMLAnchorElement>("a");
    return link ? cityOfLink(link) : null;
  };
  const onClick = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const city = cityAt(event);
    if (!city) return;
    event.preventDefault();
    event.stopPropagation();
    if (!canRun()) return;
    load();
    enterWorld(city);
  };
  const onNear = (event: Event) => {
    if (cityAt(event) && canRun()) load();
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
