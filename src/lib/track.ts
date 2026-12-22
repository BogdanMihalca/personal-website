import { readChoice } from "@/components/site/consent/storage";
import { analyticsId } from "@/site.config";

/**
 * Everything the site tells Google Analytics besides page views. The names here
 * are the names in the reports, so renaming one starts a new row there.
 * Never put in what somebody typed, or anything that says who they are.
 */
export interface Events {
  /** A message arrived. Google's own name for this one. */
  generate_lead: { topic: string };
  /** The form could not send, and why */
  contact_error: { reason: string };
  email_click: { place: string };
  email_copy: { place: string };
  cv_download: { place: string };
  /** From a case study to the product itself */
  product_open: { product: string };
  /** The first time somebody touches a demo on a page */
  demo_use: { demo: string };
  /** Reached the end of a note, and not by a quick scroll */
  article_read: { article: string; seconds: number };
  share: { method: string; content_type: "article"; item_id: string };
  article_like: { article: string };
  comment_post: { article: string };
  world_open: { city: string };
  world_leave: { city: string; seconds: number };
  pin_open: { city: string; pin: string; pin_type: string };
  secret_found: { city: string; secret: string };
  /** The command palette, the terminal or the ISS pass */
  tool_open: { tool: string };
  sky_preview: { sky: string };
  portrait_reveal: { how: "poked" | "button" };
}

type Layer = Window & { dataLayer?: unknown[] };

// Google reads the arguments object itself, not an array
const gtag: (...args: unknown[]) => void = function () {
  // eslint-disable-next-line prefer-rest-params
  (window as Layer).dataLayer?.push(arguments);
};

/** Sends an event, but only for visitors who said yes to analytics. */
export function track<Name extends keyof Events>(
  name: Name,
  details: Events[Name]
) {
  if (!(window as Layer).dataLayer || !readChoice()?.analytics) return;
  // Without an address, Tag Manager drops it
  gtag("event", name, { ...details, send_to: analyticsId });
}
