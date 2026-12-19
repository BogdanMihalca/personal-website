import Link from "next/link";
import { CookieSettingsButton } from "./consent/settings-button";
import { coordinates, person, station } from "@/site.config";

const links = [
  { href: "/legal/privacy", label: "Privacy" },
  { href: "/legal/cookies", label: "Cookies" },
  { href: "/legal/tos", label: "Terms" },
  { href: "/legal/data-deletion", label: "Data deletion" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="wrap label flex flex-col gap-x-7 gap-y-2 py-[18px] text-muted lg:flex-row lg:py-[22px]">
        <span>
          © {new Date().getFullYear()} {person.name}
        </span>
        <nav aria-label="Legal and feed">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  prefetch={false}
                  className="inline-block underline-offset-4 hover:underline max-lg:py-1"
                >
                  {label}
                </Link>
              </li>
            ))}
            <li className="empty:hidden">
              <CookieSettingsButton className="inline-block min-h-6 cursor-pointer uppercase underline-offset-4 hover:underline max-lg:py-1" />
            </li>
            <li>
              <a
                href="/blog/rss.xml"
                className="inline-block underline-offset-4 hover:underline max-lg:py-1"
              >
                RSS
              </a>
            </li>
          </ul>
        </nav>
        <span className="lg:ml-auto">
          {station} · {coordinates} · signal ok
        </span>
      </div>
    </footer>
  );
}
