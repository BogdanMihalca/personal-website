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
  "inline-flex min-h-6 items-center whitespace-nowrap underline-offset-4 hover:underline";

export function SiteFooter() {
  return (
    <footer className="dusk sky footer-horizon relative mt-[max(6vw,var(--hills))]">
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

      <div className="sky-bar">
        <div className="wrap flex flex-col gap-x-5 gap-y-2 py-[18px] text-[13px] leading-[1.45] text-muted md:grid md:grid-cols-[auto_1fr] md:items-center md:gap-x-6 xl:flex xl:flex-row xl:items-center xl:py-[22px]">
          <span className="inline-flex min-h-6 items-center whitespace-nowrap md:row-start-2 xl:row-start-auto">
            © {new Date().getFullYear()} {person.name}
          </span>
          <nav
            aria-label="Legal and feed"
            className="md:col-span-2 md:row-start-1 xl:col-span-1 xl:row-start-auto"
          >
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 xl:flex-nowrap">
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
          <span className="label min-h-6 md:row-start-2 md:inline-flex md:items-center md:justify-self-end md:whitespace-nowrap xl:row-start-auto xl:ml-auto">
            <button
              type="button"
              data-secret="terminal"
              aria-label="Open the station console"
              className="relative mr-0.5 -ml-2 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center align-middle after:absolute after:-inset-2.5"
            >
              <i className="dot" />
            </button>
            <span>
              {home.scene.pack ? (
                // The quietest of the ways into the full-screen city
                <a
                  href={worldHref(home.scene.pack)}
                  className="whitespace-nowrap underline-offset-4 hover:underline"
                >
                  {station} · enter
                </a>
              ) : (
                station
              )}{" "}
              · <span className="whitespace-nowrap">{coordinates}</span> ·{" "}
              <span className="whitespace-nowrap">signal ok</span>
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
