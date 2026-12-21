/**
 * Copies text that still has to be fetched. Safari only allows copying right
 * after the click, so it gets the promise; the others can wait for the text.
 */
export async function copyLater(text: Promise<string>) {
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
    const blob = text.then(
      (value) => new Blob([value], { type: "text/plain" })
    );
    try {
      return await navigator.clipboard.write([
        new ClipboardItem({ "text/plain": blob }),
      ]);
    } catch {
      // Older browsers want the text itself, see below
    }
  }
  await navigator.clipboard.writeText(await text);
}

async function read(path: string) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.text();
}

/** The summary for assistants, with every note at its end */
export async function siteAsMarkdown() {
  const [summary, notes] = await Promise.all([
    read("/llms.txt"),
    read("/blog/notes.json"),
  ]);
  const list = (JSON.parse(notes) as { slug: string; title: string }[]).map(
    ({ slug, title }) => `- [${title}](${location.origin}/blog/${slug}.md)`
  );
  const head = summary.split("\n## Newest notes")[0].trim();
  return `${head}\n\n## All notes\n\n${list.join("\n")}\n`;
}

export const noteAsMarkdown = (path: string) => read(`${path}.md`);
