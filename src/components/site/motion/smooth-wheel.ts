/**
 * Gives the mouse wheel some inertia. Only for mice and trackpads: touch
 * scrolling is never touched. Its loop runs only while the page moves.
 */
export function smoothWheel() {
  if (!matchMedia("(pointer: fine)").matches) return () => {};
  let stop = () => {};
  let left = false;

  import("lenis")
    .then(({ default: Lenis }) => {
      if (left) return;
      const lenis = new Lenis({ lerp: 0.14, allowNestedScroll: true });
      let frame = 0;
      let quiet = 0;
      const tick = (now: number) => {
        lenis.raf(now);
        quiet = lenis.isScrolling === "smooth" ? 0 : quiet + 1;
        frame = quiet < 10 ? requestAnimationFrame(tick) : 0;
      };
      lenis.on("virtual-scroll", () => {
        quiet = 0;
        frame ||= requestAnimationFrame(tick);
      });
      stop = () => {
        cancelAnimationFrame(frame);
        lenis.destroy();
      };
    })
    .catch(() => {}); // offline: native scrolling stays

  return () => {
    left = true;
    stop();
  };
}
