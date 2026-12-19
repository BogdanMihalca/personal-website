import { Familjen_Grotesk, Martian_Mono } from "next/font/google";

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
