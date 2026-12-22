import { daylight } from "@/lib/daylight";
import { home } from "@/site.config";

declare global {
  interface Window {
    /** Paints the sky for the previewed hour, or else for the one it is now */
    paintSky?: () => void;
    /** An hour somebody asked to see, set by hour.ts */
    skyPreview?: number;
    /** Sunrise and sunset at the station today, as hours */
    skySun?: [sunrise: number, sunset: number];
  }
}

/**
 * The hour at the station as data-sky (dawn, day, golden, night) on <html>,
 * with how far the sun or the moon has come. A page can be an hour old, so the
 * browser has to say; as a script in the head it does before anything is seen.
 * presence.ts and hour.ts call it again later. Without it the city stays in the
 * night. The limits are those of skyAt() in lib/sun-path.ts.
 */
export function SkyScript() {
  const { sunrise, sunset } = daylight();
  const code = `window.skySun=[${sunrise.toFixed(2)},${sunset.toFixed(2)}];window.paintSky=function(){try{
var r=skySun[0],s=skySun[1],d=document.documentElement,h=window.skyPreview;
if(h==null){var p=new Intl.DateTimeFormat("en-GB",{timeZone:${JSON.stringify(home.timeZone)},hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format().split(":");h=+p[0]+p[1]/60}
var sky=h<r-.7||h>s+.6?"night":h<r+.7?"dawn":h>s-1?"golden":"day",
way=sky=="night"?((h-s+24)%24)/(24-s+r):(h-r)/(s-r);
d.dataset.sky=sky;d.style.setProperty("--way",way.toFixed(3));d.style.setProperty("--high",Math.sin(way*Math.PI).toFixed(3))
}catch(e){}};paintSky()`;
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code.replace(/\n/g, "") }}
    />
  );
}
