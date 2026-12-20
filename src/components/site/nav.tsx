import Link from "next/link";
import { person } from "@/site.config";
import { MenuSheet } from "./menu-sheet";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/work", label: "Work" },
  { href: "/blog", label: "Notes" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const number = (index: number) => String(index + 1).padStart(2, "0");

export function Nav() {
  return (
    <div className="wrap flex h-[60px] items-center gap-3 md:h-[76px] lg:gap-10">
      <Link
        href="/"
        className="text-xl font-bold tracking-[-0.02em] whitespace-nowrap"
      >
        {person.name}
        <span className="font-normal text-muted max-md:hidden">
          {" "}
          · Ground Station
        </span>
      </Link>

      <nav aria-label="Main" className="ml-auto max-lg:hidden">
        <ul className="flex gap-7 text-[15px]">
          {links.map((link, i) => (
            <li key={link.href}>
              <Link
                href={link.href}
                prefetch={false}
                className="flex items-baseline gap-2 underline-offset-4 hover:underline"
              >
                <span className="label text-[10px] text-muted" aria-hidden>
                  {number(i)}
                </span>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex gap-3 max-lg:ml-auto">
        {/* Opens the command palette. Without JavaScript: the notes search. */}
        <Link
          href="/blog"
          prefetch={false}
          data-secret="palette"
          className="chip"
        >
          <span className="num text-[11px] font-medium">⌘K</span>
          <span className="text-muted max-md:sr-only">Search</span>
        </Link>
        <ThemeToggle />
        <button type="button" popoverTarget="menu" className="chip lg:hidden">
          Menu
        </button>
      </div>

      <MenuSheet>
        <nav aria-label="Menu" className="wrap pt-4 pb-6">
          <div className="flex justify-end">
            <button
              type="button"
              popoverTarget="menu"
              popoverTargetAction="hide"
              className="chip"
            >
              Close
            </button>
          </div>
          <ul>
            {links.map((link, i) => (
              <li
                key={link.href}
                className="border-b border-line last:border-0"
              >
                <Link
                  href={link.href}
                  prefetch={false}
                  className="flex items-baseline gap-4 py-4 text-[28px] leading-none font-semibold tracking-[-0.025em]"
                >
                  <span className="label text-muted" aria-hidden>
                    {number(i)}
                  </span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </MenuSheet>
    </div>
  );
}
