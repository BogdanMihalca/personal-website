"use client";

import { useEffect, useState } from "react";
import { formatCoords } from "@/lib/time";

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
            ? `${formatCoords(at.lat, at.lon, 1)}, ${Math.round(at.altitudeKm)} km up`
            : "data is resting. Back soon."
        );
      };
      update();
      timer = setInterval(update, 1000);
    })().catch(() => {
      if (!gone) setText("data is resting. Back soon.");
    });
    return () => {
      gone = true;
      clearInterval(timer);
    };
  }, []);

  return <>ISS position: {text}</>;
}
