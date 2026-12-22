import { person } from "@/site.config";
import { track } from "@/lib/track";

/** Marks the chapter one is in, and how far into it, on the rail */
function followChapters() {
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>(".rail a[href^='#']"),
  ];
  const chapters = links.flatMap((link) => {
    const heading = document.getElementById(
      decodeURIComponent(link.hash.slice(1))
    );
    return heading ? [{ item: link.parentElement!, link, heading }] : [];
  });
  const body = document.querySelector(".reading-text");
  if (!chapters.length || !body) return () => {};

  let frame = 0;
  const draw = () => {
    frame = 0;
    const line = innerHeight * 0.35;
    const tops = chapters.map(
      ({ heading }) => heading.getBoundingClientRect().top
    );
    const end = body.getBoundingClientRect().bottom;
    const atBottom =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const current = atBottom
      ? chapters.length - 1
      : tops.findLastIndex((top) => top <= line);
    chapters.forEach(({ item, link }, i) => {
      const bottom = tops[i + 1] ?? end;
      const span = Math.max(1, bottom - tops[i]);
      const share =
        i < current
          ? 1
          : i > current
            ? 0
            : Math.max(0, Math.min(1, (line - tops[i]) / span));
      item.style.setProperty("--read", String(share));
      item.dataset.state =
        i === current ? "active" : i < current ? "passed" : "";
      if (i === current) {
        if (!link.hasAttribute("aria-current")) {
          link.setAttribute("aria-current", "true");
          // A long list scrolls along inside its own box
          const list = link.closest<HTMLElement>(".rail")!;
          if (list.scrollHeight > list.clientHeight)
            list.scrollTop = item.offsetTop - list.clientHeight / 2;
        }
      } else link.removeAttribute("aria-current");
    });
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(draw);
  };
  schedule();
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener("scroll", schedule);
    removeEventListener("resize", schedule);
  };
}

const LABEL = "Copy quote + link";

/** A small pill by a selected sentence that copies it with its source */
function quoteSelection() {
  const text = document.querySelector(".reading-text");
  if (!text) return () => {};
  const touch = matchMedia("(pointer: coarse)").matches;
  const pill = document.createElement("button");
  pill.type = "button";
  pill.className = "quote-pill";
  pill.hidden = true;
  pill.textContent = LABEL;
  pill.setAttribute("aria-live", "polite");
  // Right after the text, so Tab leads from a selection to the pill
  text.after(pill);

  let quote = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hide = () => {
    pill.hidden = true;
    pill.textContent = LABEL;
  };
  const look = () => {
    const selection = getSelection();
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    quote = selection?.toString().replace(/\s+/g, " ").trim() ?? "";
    if (
      !range ||
      quote.length < 12 ||
      !text.contains(range.commonAncestorContainer)
    )
      return document.activeElement === pill ? undefined : hide();
    const box = range.getBoundingClientRect();
    if (box.bottom < 60 || box.top > innerHeight) return hide();
    pill.hidden = false;
    pill.textContent = LABEL;
    const half = pill.offsetWidth / 2 + 8;
    const x = Math.min(
      document.documentElement.clientWidth - half,
      Math.max(half, box.left + box.width / 2)
    );
    // Phones show their own menu above the selection
    const above = !touch && box.top > 150;
    pill.style.left = `${x}px`;
    pill.style.top = `${above ? box.top - 46 : Math.min(box.bottom + 12, innerHeight - 60)}px`;
  };
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(look, 180);
  };
  const copy = async () => {
    const url = location.origin + location.pathname;
    try {
      await navigator.clipboard.writeText(
        `"${quote}" — ${person.name} (${url})`
      );
      pill.textContent = "Copied";
    } catch {
      pill.textContent = "Couldn't copy";
    }
    clearTimeout(timer);
    timer = setTimeout(hide, 1600);
  };
  const onKey = (event: KeyboardEvent) => event.key === "Escape" && hide();

  // A click would first clear the selection
  // From a selection Tab goes to the pill, not to the next link in the text
  const toPill = (event: KeyboardEvent) => {
    if (event.key !== "Tab" || event.shiftKey || pill.hidden) return;
    if (document.activeElement === pill) return;
    event.preventDefault();
    pill.focus({ preventScroll: true });
  };
  addEventListener("keydown", toPill);
  pill.addEventListener("pointerdown", (event) => event.preventDefault());
  pill.addEventListener("click", copy);
  document.addEventListener("selectionchange", later);
  addEventListener("scroll", hide, { passive: true });
  addEventListener("keydown", onKey);
  return () => {
    clearTimeout(timer);
    pill.remove();
    document.removeEventListener("selectionchange", later);
    removeEventListener("scroll", hide);
    removeEventListener("keydown", onKey);
    removeEventListener("keydown", toPill);
  };
}

/** Under this it was a scroll to the comments, not a read */
const READ = 30; // seconds

/** Tells the statistics once that somebody got to the end */
function noticeEnd() {
  const body = document.querySelector(".reading-text");
  if (!body) return () => {};
  const since = performance.now();
  const check = () => {
    if (body.getBoundingClientRect().bottom > innerHeight) return;
    const seconds = Math.round((performance.now() - since) / 1000);
    if (seconds < READ) return;
    removeEventListener("scroll", check);
    track("article_read", {
      article: location.pathname.split("/").pop() ?? "",
      seconds,
    });
  };
  addEventListener("scroll", check, { passive: true });
  return () => removeEventListener("scroll", check);
}

/** Everything that helps while reading a note. Returns a function that ends it. */
export function startReader() {
  const stops = [followChapters(), quoteSelection(), noticeEnd()];
  return () => stops.forEach((stop) => stop());
}
