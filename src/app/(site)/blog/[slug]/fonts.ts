import localFont from "next/font/local";

/** For the text of a note, and nothing else. Upright only. */
export const reading = localFont({
  src: "../../../../assets/fonts/Newsreader.woff2",
  weight: "400 700",
  variable: "--font-newsreader",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
