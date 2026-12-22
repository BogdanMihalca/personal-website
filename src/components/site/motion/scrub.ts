const DIM = 0.58;
const SOFT_EDGE = 4; // words that are between dim and bright at any time
const MARGIN = 200;

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

/** Brightens the words of [data-scrub] texts one after another with the scroll. */
export function scrub() {
  const texts = [...document.querySelectorAll<HTMLElement>("[data-scrub]")];
  if (texts.length === 0) return () => {};
  let frame = 0;

  const clear = (text: HTMLElement) => {
    for (const word of text.children as HTMLCollectionOf<HTMLElement>) {
      word.style.opacity = "";
    }
  };

  const draw = () => {
    frame = 0;
    for (const text of texts) {
      const { top, bottom } = text.getBoundingClientRect();
      if (bottom < -MARGIN) {
        clear(text);
        continue;
      }
      if (top > innerHeight + MARGIN) continue;
      const start = innerHeight * 0.96;
      const end = innerHeight * 0.72;
      const progress = clamp((start - top) / (start - end));
      const words = [...text.children] as HTMLElement[];
      const lit = progress * (words.length + SOFT_EDGE);
      words.forEach((word, i) => {
        const share = clamp((lit - i) / SOFT_EDGE);
        word.style.opacity = share === 1 ? "" : String(DIM + (1 - DIM) * share);
      });
    }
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
    texts.forEach(clear);
  };
}
