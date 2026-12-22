"use client";

export function toggleTheme() {
  const root = document.documentElement;
  const current =
    root.dataset.theme ??
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
}

export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Switch between light and dark theme"
      title="Switch theme"
      className="chip w-[34px] px-0"
    >
      {/* What is on now: the sun in the light theme, the moon in the dark one.
          The styles choose, so it is right from the first paint. */}
      <svg
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        aria-hidden
      >
        <g className="theme-sun">
          <circle cx="8" cy="8" r="2.9" fill="currentColor" />
          <path d="M8 1v1.6M8 13.4V15M1 8h1.600M13.400 8H15M3.050 3.050l1.100 1.100M11.850 11.850l1.100 1.100M12.950 3.050l-1.100 1.100M4.150 11.850l-1.100 1.100" />
        </g>
        <path
          className="theme-moon"
          d="M9.800 2A6.200 6.200 0 1 0 14 10.200 5.200 5.200 0 0 1 9.800 2z"
          fill="currentColor"
        />
      </svg>
    </button>
  );
}
