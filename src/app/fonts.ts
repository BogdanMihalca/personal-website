import localFont from "next/font/local";

// Cut down by scripts/subset-fonts.py to the letters (Western European and
// Romanian), weights and widths the site uses. Served from our own domain.
export const display = localFont({
  src: "../assets/fonts/BricolageGrotesque.woff2",
  weight: "500 700",
  variable: "--font-bricolage",
  display: "swap",
});

export const sans = localFont({
  src: "../assets/fonts/Figtree.woff2",
  weight: "400 700",
  variable: "--font-figtree",
  display: "swap",
});

/** Real data only: times, coordinates, distances, dates, code. */
export const mono = localFont({
  src: "../assets/fonts/MartianMono.woff2",
  weight: "400 500",
  variable: "--font-martian",
  display: "swap",
  adjustFontFallback: false, // the fallback is a monospaced font
});
