const DIM = 0.25;
const SOFT_EDGE = 5; // words that are between dim and bright at any time
const MARGIN = 200;

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

/** Brightens the words of [data-scrub] texts one after another with the scroll. */
export function scrub() {
  const texts = [...document.querySelectorAll<HTMLElement>("[data-scrub]")];
  if (texts.length === 0) return () => {};
  let frame = 0;

  const draw = () => {
    frame = 0;
    for (const text of texts) {
      const { top, bottom, height } = text.getBoundingClientRect();
      // Far away the text stays as it is, fully readable
      if (top > innerHeight + MARGIN || bottom < -MARGIN) continue;
      const start = innerHeight * 0.9;
      const end = innerHeight * 0.55 - height / 2;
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
  };
}
