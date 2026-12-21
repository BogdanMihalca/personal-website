import { useEffect, useRef, useState } from "react";
import type { CityConfig, StampIcon } from "../core/types";
import { StampMark } from "./icons";

const WIDTH = 1500;
const HEIGHT = 1000;
const EDGE = 44;
const PAPER = "#fbf9f3";
const INK = "#16233b";

export interface PostcardFacts {
  time: string;
  weather: string;
  place: string;
}

/** The view of this moment with a white border, and the facts written on it */
async function compose(
  view: HTMLCanvasElement,
  stamp: SVGSVGElement,
  city: CityConfig,
  facts: PostcardFacts
) {
  const card = document.createElement("canvas");
  card.width = WIDTH;
  card.height = HEIGHT;
  const pen = card.getContext("2d")!;
  const style = getComputedStyle(document.body);
  const font = (name: string) => style.getPropertyValue(name).trim();
  const display = `${font("--font-bricolage")}, sans-serif`;
  const mono = `${font("--font-martian")}, monospace`;

  pen.fillStyle = PAPER;
  pen.fillRect(0, 0, WIDTH, HEIGHT);
  const box = {
    x: EDGE,
    y: EDGE,
    width: WIDTH - 2 * EDGE,
    height: HEIGHT - 2 * EDGE - 130,
  };
  // The middle of the view, cropped like background-size: cover
  const scale = Math.max(box.width / view.width, box.height / view.height);
  const width = box.width / scale;
  const height = box.height / scale;
  pen.drawImage(
    view,
    (view.width - width) / 2,
    (view.height - height) / 2,
    width,
    height,
    box.x,
    box.y,
    box.width,
    box.height
  );

  const foot = box.y + box.height;
  pen.fillStyle = INK;
  pen.textBaseline = "alphabetic";
  pen.font = `700 62px ${display}`;
  pen.fillText(city.name, EDGE, foot + 78);
  pen.font = `20px ${mono}`;
  pen.fillStyle = "#475873";
  pen.fillText(`${facts.place}   ${facts.time}`, EDGE, foot + 122);
  pen.fillText(facts.weather, EDGE + 760, foot + 122);

  // The stamp, a little crooked
  const mark = stamp.cloneNode(true) as SVGSVGElement;
  mark.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  mark.setAttribute("width", "240");
  mark.setAttribute("height", "240");
  mark.setAttribute("stroke", "#c65d3b");
  const picture = new Image();
  picture.src = `data:image/svg+xml,${encodeURIComponent(mark.outerHTML)}`;
  await picture.decode();
  pen.save();
  pen.translate(WIDTH - EDGE - 95, foot + 20);
  pen.rotate(-0.14);
  pen.fillStyle = PAPER;
  pen.beginPath();
  pen.arc(0, 0, 92, 0, Math.PI * 2);
  pen.fill();
  pen.strokeStyle = "#c65d3b";
  pen.lineWidth = 4;
  pen.stroke();
  pen.drawImage(picture, -52, -66, 104, 104);
  pen.fillStyle = "#9f4524";
  pen.font = `20px ${mono}`;
  pen.textAlign = "center";
  pen.fillText(city.iataCode, 0, 66);
  pen.restore();
  return new Promise<string>((resolve, reject) =>
    card.toBlob(
      (blob) =>
        blob
          ? resolve(URL.createObjectURL(blob))
          : reject(new Error("No picture")),
      "image/jpeg",
      0.92
    )
  );
}

interface Props {
  city: CityConfig;
  facts: PostcardFacts;
  snapshot: () => HTMLCanvasElement;
  onClose: () => void;
}

export function Postcard({ city, facts, snapshot, onClose }: Props) {
  const stamp = useRef<HTMLSpanElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [picture, setPicture] = useState<string>();
  const [failed, setFailed] = useState(false);
  // One picture of the moment it was asked for, whatever changes afterwards
  const moment = useRef({ city, facts, snapshot });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    close.current?.focus({ preventScroll: true });
    let address: string | undefined;
    let closed = false;
    const { city, facts, snapshot } = moment.current;
    compose(snapshot(), stamp.current!.querySelector("svg")!, city, facts)
      .then((url) => {
        address = url;
        if (closed) URL.revokeObjectURL(url);
        else setPicture(url);
      })
      .catch(() => setFailed(true));
    return () => {
      closed = true;
      if (address) URL.revokeObjectURL(address);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div
      className="passport"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="postcard" aria-label={`Postcard from ${city.name}`}>
        <span ref={stamp} className="sr-only">
          <StampMark icon={city.stampIcon satisfies StampIcon} />
        </span>
        <div className="postcard-picture">
          {picture && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={picture}
              width={WIDTH}
              height={HEIGHT}
              alt={`${city.name}, ${facts.time}. ${facts.weather}`}
            />
          )}
          {failed && <p>The browser would not give the picture away.</p>}
        </div>
        <div className="mt-3 flex justify-center gap-2">
          {picture && (
            <a
              href={picture}
              download={`postcard-${city.id}.jpg`}
              className="hud-chip hud-solid"
            >
              Save the postcard
            </a>
          )}
          <button
            ref={close}
            type="button"
            className="hud-chip"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </section>
    </div>
  );
}
