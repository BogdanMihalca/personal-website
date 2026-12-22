/**
 * Gives the mouse wheel some inertia. Only for mice and trackpads: touch
 * scrolling is never touched. Its loop runs only while the page moves.
 */
export function smoothWheel() {
  if (!matchMedia("(pointer: fine)").matches || navigator.webdriver) {
    return () => {};
  }
  let stop = () => {};
  let left = false;

  import("lenis")
    .then(({ default: Lenis }) => {
      if (left) return;
      const lenis = new Lenis({
        lerp: 0.14,
        allowNestedScroll: true,
        anchors: true,
        stopInertiaOnNavigate: true,
        autoRaf: true,
      });
      stop = () => {
        lenis.destroy();
      };
    })
    .catch(() => {}); // offline: native scrolling stays

  return () => {
    left = true;
    stop();
  };
}
