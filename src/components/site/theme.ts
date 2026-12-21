/** The theme one sees: the visitor's choice, or that of the system */
export const isDark = () => {
  const { theme } = document.documentElement.dataset;
  return theme
    ? theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
};

/** Runs after every change of the theme. Returns the way to stop. */
export function onTheme(run: () => void) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", run);
  const observer = new MutationObserver(run);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  return () => {
    media.removeEventListener("change", run);
    observer.disconnect();
  };
}
