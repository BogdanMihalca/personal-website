import { cityOfLink, enterWorld } from "./address";

let lastTrigger: HTMLElement | null = null;
export const lastWorldTrigger = () => lastTrigger;

/**
 * Opens links into the world without a page load. Captured before lenis and
 * Next.js see the click. Without WebGL there is no world, and they stay quiet.
 */
export function followWorldLinks(canRun: () => boolean, load: () => void) {
  const linkAt = (event: Event) =>
    (event.target as Element).closest?.<HTMLAnchorElement>("a") ?? null;
  const cityAt = (event: Event) => {
    const link = linkAt(event);
    return link ? cityOfLink(link) : null;
  };
  const onClick = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = linkAt(event);
    const city = link ? cityOfLink(link) : null;
    if (!city) return;
    event.preventDefault();
    event.stopPropagation();
    lastTrigger = link;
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
