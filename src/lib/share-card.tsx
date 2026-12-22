import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { imageHosts } from "@/lib/image-hosts";
import { coordinates, person, station } from "@/site.config";

const font = (file: string) =>
  readFile(join(process.cwd(), "src/assets/fonts", file));
let cachedFonts: [Buffer, Buffer] | null = null;
async function getFonts(): Promise<[Buffer, Buffer]> {
  if (cachedFonts) return cachedFonts;
  const loaded = (await Promise.all([
    font("BricolageGrotesque-SemiBold.ttf"),
    font("MartianMono-Regular.ttf"),
  ])) as [Buffer, Buffer];
  cachedFonts = loaded;
  return loaded;
}

interface ShareCard {
  label: string;
  title: string;
  /** Top right, such as a date */
  value?: string;
  /** Address of a picture to show in a frame beside the title */
  image?: string | null;
}

const CARD_IMAGE = { width: 460, height: 306 };

/**
 * The picture as data for the card, or null: a share image without its picture
 * is better than none. The renderer only reads PNG and JPEG.
 */
async function loadImage(src?: string | null): Promise<string | null> {
  if (!src || !URL.canParse(src)) return null;
  const { protocol, hostname } = new URL(src);
  if (protocol !== "https:" || !imageHosts.includes(hostname)) return null;
  const address = src.replace(
    /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/,
    `$1c_fill,w_${CARD_IMAGE.width * 2},h_${CARD_IMAGE.height * 2},f_jpg,q_80/`
  );
  try {
    const response = await fetch(address, {
      redirect: "error",
      signal: AbortSignal.timeout(6000),
    });
    const type = response.headers.get("content-type") ?? "";
    const contentLength = Number(response.headers.get("content-length") ?? 0);
    if (
      !response.ok ||
      !/^image\/(png|jpe?g)/.test(type) ||
      (Number.isFinite(contentLength) && contentLength > 6_000_000)
    ) {
      return null;
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 6_000_000) return null;
    return `data:${type.split(";")[0]};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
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

/** The 1200×630 cover used for every page and post. */
export async function shareCard({ label, title, value, image }: ShareCard) {
  const [[sans, mono], picture] = await Promise.all([
    getFonts(),
    loadImage(image),
  ]);
  const text = cleanText(title || "Notes", 140);
  const safeLabel = cleanText(label || "Note", 60);
  const safeValue = value ? cleanText(value, 40) : "";
  const length = [...text].length;

  const render = (img: string | null) => {
    const size = img
      ? length > 80
        ? 46
        : length > 50
          ? 54
          : 64
      : length > 90
        ? 62
        : length > 45
          ? 76
          : 104;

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
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              maxWidth: img ? 550 : 1040,
              fontSize: size,
              lineHeight: img ? 1.06 : 1.02,
              letterSpacing: "-0.035em",
              overflowWrap: "break-word",
              wordBreak: "break-word",
            }}
          >
            {text}
          </div>
          {img && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                padding: 9,
                border: "2px solid #a9bac5",
                borderRadius: 22,
                background: "#f7f6f2",
                boxShadow: "0 22px 44px rgba(22, 35, 59, 0.22)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={img} {...CARD_IMAGE} style={{ borderRadius: 13 }} />
              <span
                style={{
                  padding: "12px 8px 5px",
                  fontFamily: "Martian",
                  fontSize: 15,
                  letterSpacing: "0.03em",
                  textTransform: "uppercase",
                  color: "#475873",
                }}
              >
                Fig. 01 · received image
              </span>
            </div>
          )}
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
  };

  if (!picture) return render(null);
  try {
    return await render(picture);
  } catch {
    return render(null);
  }
}
