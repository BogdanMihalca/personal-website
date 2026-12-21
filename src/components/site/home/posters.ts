import type { CSSProperties } from "react";
import { home } from "@/site.config";

const poster = (theme: string, size: string, type: string) =>
  `/hero/${home.scene.pack}-${theme}-${size}.${type}`;

const posterImage = (theme: string, size: string) =>
  `image-set(url("${poster(theme, size, "avif")}") type("image/avif"), url("${poster(theme, size, "webp")}") type("image/webp"))`;

/** The poster files as custom properties, for `.poster` in site.css */
export const posterVars = {
  "--poster-chalk-phone": posterImage("chalk", "phone"),
  "--poster-chalk-desktop": posterImage("chalk", "desktop"),
  "--poster-obsidian-phone": posterImage("obsidian", "phone"),
  "--poster-obsidian-desktop": posterImage("obsidian", "desktop"),
} as CSSProperties;

/**
 * CSS picks the poster, so the browser would find it late. The visitor's theme
 * lives in their browser, so a small script preloads the one poster that will
 * show: the saved theme, else the system's. [href, media] for each width.
 */
export const posterPreloads = Object.fromEntries(
  [
    ["light", "chalk"],
    ["dark", "obsidian"],
  ].map(([scheme, theme]) => [
    scheme,
    [
      [poster(theme, "phone", "avif"), "(max-width: 719.98px)"],
      [poster(theme, "desktop", "avif"), "(min-width: 720px)"],
    ],
  ])
) as Record<"light" | "dark", [href: string, media: string][]>;
