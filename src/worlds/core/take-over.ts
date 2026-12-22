import { lastWorldTrigger } from "./link-listener";

/**
 * Lifts an element above the whole page without moving it in the document, so
 * its canvas keeps running. The rest of the page stays where it is, but can't
 * be scrolled or reached. Returns a function that puts everything back.
 */
export function takeOver(frame: HTMLElement) {
  const active = document.activeElement as HTMLElement | null;
  const opener =
    active && active !== document.body
      ? active
      : (lastWorldTrigger() ??
        document.querySelector<HTMLElement>(".explore"));
  const others: Element[] = [];
  for (
    let element: Element = frame;
    element !== document.body && element.parentElement;
    element = element.parentElement
  ) {
    for (const sibling of element.parentElement.children) {
      if (sibling === element || sibling.hasAttribute("inert")) continue;
      if (sibling.matches("script, style, link")) continue;
      sibling.setAttribute("inert", "");
      others.push(sibling);
    }
  }
  const root = document.documentElement;
  root.dataset.worldOpen = "";
  frame.dataset.world = "";
  frame.setAttribute("popover", "manual");
  frame.showPopover();
  // The opener may be out of reach now, and Esc has to arrive here
  frame.focus({ preventScroll: true });

  return () => {
    frame.hidePopover();
    frame.removeAttribute("popover");
    delete frame.dataset.world;
    delete root.dataset.worldOpen;
    others.forEach((element) => element.removeAttribute("inert"));
    if (opener?.isConnected && opener !== document.body) {
      opener.focus({ preventScroll: true });
    }
  };
}
