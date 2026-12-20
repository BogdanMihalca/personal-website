import { Familjen_Grotesk, Martian_Mono, Newsreader } from "next/font/google";

// Downloaded at build time and served from our own domain.
export const sans = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--font-familjen",
  display: "swap",
});

export const mono = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-martian",
  display: "swap",
});

/** The personal voice: a few short asides in italics. Not preloaded, because it
 * must not compete with the name and the poster. */
export const voice = Newsreader({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-newsreader",
  display: "swap",
  preload: false,
});
