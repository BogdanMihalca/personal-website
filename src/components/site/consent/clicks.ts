import { track } from "@/lib/track";

/** Which part of the page something is in: "/work header", "/contact main" */
function placeOf(element: Element) {
  const part = element.closest("header, footer, dialog, main");
  return `${location.pathname} ${part?.localName ?? "page"}`;
}

/** The demos somebody has touched, by page, so that each counts once */
const used = new Set<string>();

function onDemo({ target, isTrusted }: Event) {
  const demo =
    isTrusted &&
    (target as Element).closest?.<HTMLElement>("[data-demo-name]")?.dataset
      .demoName;
  if (!demo || used.has(location.pathname + demo)) return;
  used.add(location.pathname + demo);
  track("demo_use", { demo });
}

function onClick({ target }: Event) {
  const link = (target as Element).closest?.<HTMLAnchorElement>("a[href]");
  if (!link) return;
  if (link.dataset.product)
    track("product_open", { product: link.dataset.product });
  else if (link.protocol === "mailto:")
    track("email_click", { place: placeOf(link) });
  else if (link.pathname === "/cv.pdf")
    track("cv_download", { place: placeOf(link) });
}

let watching = false;

/** Links and demos, for the whole site at once. Only loaded after a yes. */
export function watchClicks() {
  if (watching) return;
  watching = true;
  addEventListener("click", onClick, true);
  addEventListener("click", onDemo, true);
  addEventListener("input", onDemo, true);
}
