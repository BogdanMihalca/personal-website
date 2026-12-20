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
 * CSS picks the poster, so the browser would find it late. These preloads match
 * the default theme and only the fitting one is fetched.
 */
export const posterPreloads = [
  { theme: "chalk", scheme: "light" },
  { theme: "obsidian", scheme: "dark" },
].flatMap(({ theme, scheme }) => [
  {
    href: poster(theme, "phone", "avif"),
    media: `(prefers-color-scheme: ${scheme}) and (max-width: 719.98px)`,
  },
  {
    href: poster(theme, "desktop", "avif"),
    media: `(prefers-color-scheme: ${scheme}) and (min-width: 720px)`,
  },
]);
