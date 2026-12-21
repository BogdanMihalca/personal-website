import { worldHref } from "@/worlds/core/address";
import Link from "next/link";
import { Horizon } from "./horizon";
import { CopyMarkdown } from "./copy-markdown";
import { SoundToggle } from "./sound/toggle";
import { CookieSettingsButton } from "./consent/settings-button";
import { dressFor } from "@/content/seasons";
import { Bodies } from "./sky/bodies";
import { Skyline } from "@/scenes/skyline";
import { coordinates, home, person, station } from "@/site.config";

const links = [
  { href: "/legal/privacy", label: "Privacy" },
  { href: "/legal/cookies", label: "Cookies" },
  { href: "/legal/tos", label: "Terms" },
  { href: "/legal/data-deletion", label: "Data deletion" },
];

// The same box for links and the button, so they share one baseline
const item =
  "inline-flex min-h-6 items-center underline-offset-4 hover:underline";

export function SiteFooter() {
  return (
    <footer className="dusk sky footer-horizon relative mt-[6vw]">
      <Horizon shape="wide" />
      {home.scene.pack && (
        <div className="sky-view">
          <Bodies />
          <Skyline
            city={home.scene.pack}
            dress={dressFor(new Date(), home.timeZone, home.scene.pack)}
          />
        </div>
      )}

      <div className="wrap meta flex flex-col gap-x-7 gap-y-2 py-[18px] text-muted lg:flex-row lg:flex-wrap lg:items-center lg:py-[22px]">
        <span>
          © {new Date().getFullYear()} {person.name}
        </span>
        <nav aria-label="Legal and feed">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} prefetch={false} className={item}>
                  {label}
                </Link>
              </li>
            ))}
            <li className="empty:hidden">
              <CookieSettingsButton className={`${item} cursor-pointer`} />
            </li>
            <li>
              <a href="/blog/rss.xml" className={item}>
                RSS
              </a>
            </li>
            <li>
              <CopyMarkdown className={`${item} cursor-pointer`} />
            </li>
            <li className="print:hidden">
              <SoundToggle className={`${item} cursor-pointer gap-1.5`} />
            </li>
          </ul>
        </nav>
        <span className="label lg:ml-auto">
          <button
            type="button"
            data-secret="terminal"
            aria-label="Open the station console"
            className="relative mr-1 -ml-2 inline-flex size-6 cursor-pointer items-center justify-center align-middle after:absolute after:-inset-2.5"
          >
            <i className="dot" />
          </button>
          {home.scene.pack ? (
            // The quietest of the ways into the full-screen city
            <a
              href={worldHref(home.scene.pack)}
              className="underline-offset-4 hover:underline"
            >
              {station} · enter
            </a>
          ) : (
            station
          )}{" "}
          · {coordinates} · signal ok
        </span>
      </div>
    </footer>
  );
}
