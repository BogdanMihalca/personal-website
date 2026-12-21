const REACH = 190; // pixels around the pointer
const REST = { weight: 700, width: 92 }; // as the site's own display font
const FULL = { weight: 800, width: 100 };
const THIN = { weight: 330, width: 78 };

/**
 * The letters of the name swell under the pointer, those beside it make room,
 * and all of them spring back. Mouse only. The extra font holds just these
 * letters and loads on the first touch of the name.
 */
export function playName(name: HTMLElement) {
  let stopped = false;
  let letters: {
    element: HTMLElement;
    x: number;
    y: number;
    now: number;
    speed: number;
  }[] = [];
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;
  const original = [...name.childNodes];

  /** Every letter gets a box as wide as it is now, so nothing around it moves */
  const split = () => {
    const range = document.createRange();
    const pieces: Node[] = [];
    const found: { text: string; box: DOMRect }[] = [];
    for (const node of original) {
      if (node.nodeType !== Node.TEXT_NODE) {
        pieces.push(node.cloneNode());
        continue;
      }
      const text = node.textContent ?? "";
      for (let i = 0; i < text.length; i += 1) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const box = range.getBoundingClientRect();
        found.push({ text: text[i], box });
        const span = document.createElement("span");
        span.textContent = text[i];
        span.className = "name-letter";
        span.style.width = `${box.width}px`;
        pieces.push(span);
      }
    }
    const spoken = document.createElement("span");
    spoken.className = "sr-only";
    spoken.textContent = found
      .map(({ text }) => text)
      .join("")
      .replace(/(?<=[a-z])(?=[A-Z])/, " ");
    const shown = document.createElement("span");
    shown.setAttribute("aria-hidden", "true");
    shown.append(...pieces);
    name.replaceChildren(spoken, shown);
    letters = [...shown.querySelectorAll<HTMLElement>(".name-letter")].map(
      (element) => ({ element, x: 0, y: 0, now: 0, speed: 0 })
    );
    measure();
  };
  const measure = () => {
    for (const letter of letters) {
      const box = letter.element.getBoundingClientRect();
      letter.x = box.left + box.width / 2 + scrollX;
      letter.y = box.top + box.height / 2 + scrollY;
    }
  };
  const join = () => {
    if (letters.length) name.replaceChildren(...original);
    letters = [];
  };

  const step = () => {
    frame = 0;
    let moving = !!pointer;
    for (const letter of letters) {
      const near = pointer
        ? Math.max(
            0,
            1 - Math.hypot(pointer.x - letter.x, pointer.y - letter.y) / REACH
          )
        : 0;
      // 1 right under the pointer, below 0 a little further away
      const goal = pointer && near > 0 ? near * 1.5 - 0.5 : 0;
      letter.speed = (letter.speed + (goal - letter.now) * 0.16) * 0.76;
      letter.now += letter.speed;
      if (Math.abs(letter.speed) > 0.002 || Math.abs(letter.now - goal) > 0.004)
        moving = true;
      const share = Math.min(1, Math.abs(letter.now));
      const to = letter.now > 0 ? FULL : THIN;
      letter.element.style.fontVariationSettings = `"wght" ${(REST.weight + (to.weight - REST.weight) * share).toFixed(0)}, "wdth" ${(REST.width + (to.width - REST.width) * share).toFixed(1)}`;
      letter.element.style.transform = `translateY(${(-6 * Math.max(0, letter.now)).toFixed(1)}px)`;
    }
    if (moving) frame = requestAnimationFrame(step);
    else join(); // at rest it is plain text again
  };

  const onEnter = async (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer = { x: event.pageX, y: event.pageY };
    try {
      await import("./name-play.css");
      await document.fonts.load('700 96px "Name Play"', "Bogdan");
    } catch {
      return;
    }
    if (stopped || !pointer) return;
    if (!letters.length) split();
    frame ||= requestAnimationFrame(step);
  };
  const onMove = (event: PointerEvent) => {
    if (pointer) pointer = { x: event.pageX, y: event.pageY };
  };
  const onLeave = () => {
    pointer = null;
  };

  name.addEventListener("pointerenter", onEnter);
  name.addEventListener("pointermove", onMove);
  name.addEventListener("pointerleave", onLeave);
  addEventListener("resize", join);
  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    join();
    name.removeEventListener("pointerenter", onEnter);
    name.removeEventListener("pointermove", onMove);
    name.removeEventListener("pointerleave", onLeave);
    removeEventListener("resize", join);
  };
}
