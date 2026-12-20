"use client";

import { useEffect, useState } from "react";

const side = (value: number, positive: string, negative: string) =>
  `${Math.abs(value).toFixed(1)}°${value >= 0 ? positive : negative}`;

/** Where the ISS is right now, for the 404 page. */
export function IssPosition() {
  const [text, setText] = useState("locating");

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    let gone = false;
    (async () => {
      const { watchIss } = await import("@/lib/iss-live");
      const locate = await watchIss();
      if (gone) return;
      const update = () => {
        const at = locate(new Date());
        setText(
          at
            ? `${side(at.lat, "N", "S")} ${side(at.lon, "E", "W")}, ${Math.round(at.altitudeKm)} km up`
            : "data is resting. Back soon."
        );
      };
      update();
      timer = setInterval(update, 1000);
    })().catch(() => setText("data is resting. Back soon."));
    return () => {
      gone = true;
      clearInterval(timer);
    };
  }, []);

  return <>ISS position: {text}</>;
}
