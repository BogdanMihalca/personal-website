"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isOpen, journey } from "@/content/journey";
import { products } from "@/content/work";
import type { NoteTitle } from "@/lib/data/notes";
import { enterWorld, worldHref } from "@/worlds/core/address";
import { home, person } from "@/site.config";
import { track } from "@/lib/track";
import { copyLater, noteAsMarkdown, siteAsMarkdown } from "../copy-later";
import { CategoryDot } from "../note-rows";
import { toggleTheme } from "../theme-toggle";

const pages = [
  ["Home", "/"],
  ["Work", "/work"],
  ...products.map(({ name, slug }) => [name, `/work/${slug}`]),
  ["Notes", "/blog"],
  ["About", "/about"],
  ["Contact", "/contact"],
];

const world = journey
  .filter(isOpen)
  .map(({ id, city }): [string, string] => [
    id === home.scene.pack ? "Explore 3D world" : `Fly to ${city}`,
    worldHref(id),
  ]);

const LATEST = 5;

/** Every word has to appear somewhere. Fuzzy matches would bury the good ones. */
const matches = (value: string, search: string, keywords: string[] = []) => {
  const text = [value, ...keywords].join(" ").toLowerCase();
  const words = search.toLowerCase().split(/\s+/);
  return words.every((word) => text.includes(word)) ? 1 : 0;
};

const item =
  "flex min-h-10 cursor-pointer items-center justify-between gap-4 rounded-md px-3 py-2 text-[15px] leading-snug data-[selected=true]:bg-accent-soft";

/** Pages, notes and actions behind one search field. */
export function Palette({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const handedOff = useRef(false);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState<NoteTitle[]>([]);
  const [markdown, setMarkdown] = useState<string>();
  const [answer, setAnswer] = useState<ReactNode>();

  // Restore focus explicitly on unmount: React detaches <dialog> before layout
  // cleanup runs, so native dialog.close() alone can drop focus onto <body>.
  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    element?.showModal();
    input.current?.focus(); // the browser would pick the list around it
    return () => {
      element?.close();
      if (!handedOff.current && opener?.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    let closed = false;
    // Ready before anyone asks: browsers only copy right after a click
    (async () => {
      const response = await fetch("/blog/notes.json");
      const list: NoteTitle[] = response.ok ? await response.json() : [];
      if (closed) return;
      setNotes(list);
      const text = await siteAsMarkdown(list);
      if (!closed) setMarkdown(text);
    })().catch(() => {}); // offline: pages and actions still work
    return () => {
      closed = true;
    };
  }, []);

  const go = (path: string) => {
    handedOff.current = true;
    onClose();
    // The scene on the home page listens for its links
    const city = path.startsWith("/?") && new URLSearchParams(path.slice(2));
    if (city && location.pathname === "/") enterWorld(city.get("city")!);
    else router.push(path);
  };
  const copy = (text: string | undefined, done: string) => {
    if (!text) {
      setAnswer("Still loading. Try again in a second.");
      return;
    }
    navigator.clipboard.writeText(text).then(
      () => setAnswer(done),
      () => setAnswer("The browser did not allow copying.")
    );
  };

  const note = /^\/blog\/[^/]+$/.test(location.pathname);
  const actions: [string, () => void, string?][] = [
    ...(note
      ? ([
          [
            "Copy this note as Markdown",
            () =>
              copyLater(noteAsMarkdown(location.pathname)).then(
                () => setAnswer("Copied. The whole note, headings and all."),
                () => setAnswer("The browser did not allow copying.")
              ),
            "ai llm agent md",
          ],
        ] as [string, () => void, string][])
      : []),
    [
      "Copy email",
      () => {
        copy(person.email, "Copied — talk soon.");
        track("email_copy", { place: "palette" });
      },
      "contact",
    ],
    [
      "Download CV",
      () => {
        track("cv_download", { place: "palette" });
        // A file, not a page
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        location.assign("/cv.pdf");
      },
      "resume pdf",
    ],
    ["Switch theme", toggleTheme, "dark light obsidian chalk"],
    [
      "X-ray this page",
      () => {
        handedOff.current = true;
        onClose();
        import("./xray").then(({ toggleXray }) => toggleXray()).catch(() => {});
      },
      "xray blueprint grid wireframe alt+x",
    ],
    [
      "Copy site as Markdown",
      () => copy(markdown, "Copied. Paste it into your favourite model."),
      "ai llm agent",
    ],
  ];

  // Listed only for those who type them
  const hidden: [string, () => void][] = [
    ["sudo hire", () => setAnswer(<HireRequest />)],
    ["coffee", () => setAnswer("Brewing… this is a static site.")],
    [
      "zero-g",
      () => {
        handedOff.current = true;
        onClose();
        import("./zero-g")
          .then(({ toggleZeroG }) => toggleZeroG())
          .catch(() => {});
      },
    ],
  ];
  const typed = query.trim().toLowerCase();
  const found = hidden.filter(
    ([name]) => typed.length > 2 && name.startsWith(typed)
  );

  return (
    <dialog
      ref={dialog}
      aria-label="Command palette"
      data-lenis-prevent
      className="palette"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
    >
      <Command label="Command palette" filter={matches} loop>
        <div className="flex items-center gap-2 border-b border-line pr-2">
          <Command.Input
            ref={input}
            value={query}
            onValueChange={(value) => {
              setQuery(value);
              setAnswer(undefined);
            }}
            placeholder="Search notes, pages, actions"
            className="h-14 min-w-0 grow bg-transparent px-5 text-[17px] outline-none placeholder:text-muted"
          />
          <button type="button" onClick={onClose} className="chip h-7 text-xs">
            Esc<span className="sr-only">: close</span>
          </button>
        </div>
        <Command.List className="max-h-[min(52dvh,420px)] overflow-y-auto overscroll-contain p-2">
          <Command.Empty className="px-3 py-6 text-[15px] text-muted">
            Nothing with that name in orbit.
          </Command.Empty>
          {found.length > 0 && (
            <Command.Group heading="Hidden">
              {found.map(([name, run]) => (
                <Command.Item
                  key={name}
                  value={name}
                  onSelect={run}
                  className={`${item} num`}
                >
                  {name}
                </Command.Item>
              ))}
            </Command.Group>
          )}
          <Command.Group heading="Go to">
            {[...pages, ...world].map(([name, path]) => (
              <Command.Item
                key={path}
                value={`page ${name}`}
                onSelect={() => go(path)}
                className={item}
              >
                {name}
                <span className="num text-[11px] text-muted">{path}</span>
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Group heading="Do">
            {actions.map(([name, run, words = ""]) => (
              <Command.Item
                key={name}
                value={name}
                keywords={[words]}
                onSelect={run}
                className={item}
              >
                {name}
              </Command.Item>
            ))}
          </Command.Group>
          {notes.length > 0 && (
            <Command.Group heading={typed ? "Notes" : "Latest notes"}>
              {(typed ? notes : notes.slice(0, LATEST)).map((note) => (
                <Command.Item
                  key={note.slug}
                  value={note.slug}
                  keywords={[note.title, note.category ?? ""]}
                  onSelect={() => go(`/blog/${note.slug}`)}
                  className={item}
                >
                  {note.title}
                  {note.category && (
                    <span className="label inline-flex shrink-0 items-center text-[10px] text-muted max-md:hidden">
                      <CategoryDot category={note.category} />
                      {note.category}
                    </span>
                  )}
                </Command.Item>
              ))}
            </Command.Group>
          )}
        </Command.List>
      </Command>
      <div
        role="status"
        className="border-t border-line px-5 py-3 text-[15px] empty:hidden"
      >
        {answer}
      </div>
    </dialog>
  );
}

function HireRequest() {
  return (
    <div className="num text-[13px] leading-relaxed">
      <p>[sudo] permission request (a pretend one)</p>
      <p className="text-muted">
        user: you · action: hire {person.firstName.toLowerCase()} · scope:{" "}
        {person.role.toLowerCase()}
      </p>
      <p>
        Needs one human approval:{" "}
        <a
          href={`mailto:${person.email}?subject=sudo%20hire`}
          className="text-accent underline underline-offset-4"
        >
          {person.email}
        </a>
      </p>
    </div>
  );
}
