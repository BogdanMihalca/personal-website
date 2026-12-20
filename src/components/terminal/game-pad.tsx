"use client";

const keys = ["a", "w", "s", "d"] as const;
const arrows = { a: "←", w: "↑", s: "↓", d: "→" };

/** The games listen for keys. On touch screens these buttons press them. */
export function GamePad() {
  return (
    <div className="mt-3 hidden justify-center gap-2 pointer-coarse:flex">
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          aria-label={`Key ${key.toUpperCase()}`}
          className="size-12 rounded border border-cyan-500/50 bg-black/60 font-mono text-lg text-cyan-300"
          onPointerDown={() =>
            window.dispatchEvent(new KeyboardEvent("keydown", { key }))
          }
        >
          {arrows[key]}
        </button>
      ))}
    </div>
  );
}
