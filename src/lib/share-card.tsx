import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { coordinates, person, station } from "@/site.config";

const font = (file: string) =>
  readFile(join(process.cwd(), "src/assets/fonts", file));
const fonts = Promise.all([
  font("BricolageGrotesque-SemiBold.ttf"),
  font("MartianMono-Regular.ttf"),
]);
// Handled where the fonts are used; without this a missing file ends the process
fonts.catch(() => {});

interface ShareCard {
  label: string;
  title: string;
  /** Top right, such as a date */
  value?: string;
}

/** Removes lone surrogates and control codes, and trims by full code points. */
function cleanText(input: string, maxChars: number) {
  const safe = input
    .toWellFormed()
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim();
  const glyphs = [...safe];
  return glyphs.length > maxChars
    ? `${glyphs.slice(0, maxChars - 1).join("")}…`
    : safe;
}

/** The 1200×630 typographic cover used for every page and post. */
export async function shareCard({ label, title, value }: ShareCard) {
  const [sans, mono] = await fonts;
  const text = cleanText(title || "Notes", 140);
  const safeLabel = cleanText(label || "Note", 60);
  const safeValue = value ? cleanText(value, 40) : "";
  const length = [...text].length;
  const size = length > 90 ? 62 : length > 45 ? 76 : 104;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 64px",
        background: "#ebf2f6",
        color: "#16233b",
        fontFamily: "Bricolage",
      }}
    >
      <svg
        width="1200"
        height="630"
        viewBox="0 0 1200 630"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <path
          d="M-20 560 Q 640 300 1220 520"
          fill="none"
          stroke="#2456e6"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeDasharray="10 12"
        />
        <circle cx="1010" cy="455" r="18" fill="#2456e6" fillOpacity="0.12" />
        <circle cx="1010" cy="455" r="8" fill="#2456e6" />
      </svg>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 24,
          fontFamily: "Martian",
          fontSize: 20,
          letterSpacing: "0.03em",
          textTransform: "uppercase",
          color: "#475873",
        }}
      >
        <span>{safeLabel}</span>
        <span>{safeValue}</span>
      </div>
      <div
        style={{
          display: "flex",
          maxWidth: 1040,
          fontSize: size,
          lineHeight: 1.02,
          letterSpacing: "-0.035em",
          overflowWrap: "break-word",
          wordBreak: "break-word",
        }}
      >
        {text}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          borderTop: "2px solid #cdd8df",
          paddingTop: 24,
          fontSize: 30,
        }}
      >
        <span>{person.name}</span>
        <span style={{ fontFamily: "Martian", fontSize: 20, color: "#475873" }}>
          {`${station} · ${coordinates}`}
        </span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Bricolage", data: sans, weight: 600 },
        { name: "Martian", data: mono, weight: 400 },
      ],
    }
  );
}
