import Link from "next/link";
import { person } from "@/site.config";
import { AccountMenu } from "./account";
import { MenuSheet } from "./menu-sheet";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/work", label: "Work" },
  { href: "/blog", label: "Notes" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Nav() {
  return (
    <div className="wrap flex h-[60px] items-center gap-2 md:h-[76px] md:gap-3 lg:gap-10">
      <Link
        href="/"
        className="font-display text-[19px] md:text-[21px] font-semibold tracking-[-0.015em] whitespace-nowrap"
      >
        {person.name}
        <span className="font-normal text-muted max-md:hidden">
          {" "}
          · Ground Station
        </span>
      </Link>

      <nav aria-label="Main" className="ml-auto max-lg:hidden">
        <ul className="flex gap-7 text-[15px]">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                prefetch={false}
                className="font-medium underline-offset-4 hover:underline"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex gap-1.5 max-lg:ml-auto sm:gap-2 md:gap-3">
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
        <AccountMenu />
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
            {links.map((link) => (
              <li
                key={link.href}
                className="border-b border-line last:border-0"
              >
                <Link
                  href={link.href}
                  prefetch={false}
                  className="block py-4 font-display text-[30px] leading-none font-semibold tracking-[-0.02em]"
                >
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
