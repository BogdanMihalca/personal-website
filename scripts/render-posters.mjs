// Renders the hero posters to public/hero/. Run "npm run render-posters" after
// changing the scene or a landmark pack, and commit the result with the change.
//
// Needs Chrome (set CHROME_PATH if it is not in the usual place).
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const PACK = "barcelona";
const CHROME =
  process.env.CHROME_PATH ??
  (process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "/usr/bin/google-chrome");

// Heights match the hero. Widths are larger than the screen because the page
// centres the poster and crops the sides, exactly as the live camera does.
const SIZES = {
  desktop: { width: 2560, height: 600, scale: 1.5, quality: 50 },
  phone: { width: 719, height: 380, scale: 1.5, quality: 50 },
};
const THEMES = { chalk: "light", obsidian: "dark" };
const PAGE = { light: "#ebf2f6", dark: "#071521" }; // --tone-hero in site.css

const page = (dark, phone, { width, height, scale }) => `<!doctype html>
<style>body{margin:0;background:${dark ? PAGE.dark : PAGE.light}}canvas{display:block}</style>
<canvas style="width:${width}px;height:${height}px"></canvas>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","@/":"/src/"}}</script>
<script type="module">
  import { loadPack } from "@/scenes/index";
  import { createStage, POSTER_TIME } from "@/components/site/home/scene/stage";
  const stage = await createStage(document.querySelector("canvas"), {
    pack: await loadPack("${PACK}"), dark: ${dark}, phone: ${phone}, still: true,
  });
  stage.resize(${width}, ${height}, ${scale});
  stage.launch(POSTER_TIME - 2.6); // a rocket a third of the way up
  stage.render(POSTER_TIME);
  window.anchors = stage.anchors();
</script>`;

// Serves the scene's own source files. Node removes the TypeScript types, so
// the posters need no separate build.
const server = createServer(async (request, response) => {
  const { pathname, searchParams } = new URL(request.url, "http://localhost");
  try {
    if (pathname === "/") {
      const size = searchParams.get("size");
      response.setHeader("content-type", "text/html");
      response.end(
        page(
          searchParams.get("theme") === "dark",
          size === "phone",
          SIZES[size]
        )
      );
      return;
    }
    const isSource = pathname.startsWith("/src/");
    const isFolder = isSource && pathname.endsWith("/scenes");
    const file = `${pathname}${isFolder ? "/index" : ""}${isSource ? ".ts" : ""}`;
    const code = await readFile(join(root, file), "utf8");
    response.setHeader("content-type", "text/javascript");
    response.end(isSource ? stripTypeScriptTypes(code) : code);
  } catch {
    response.statusCode = 404;
    response.end();
  }
}).listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
});
const labels = {};
try {
  await mkdir(`${root}public/hero`, { recursive: true });
  for (const [size, options] of Object.entries(SIZES)) {
    for (const [name, theme] of Object.entries(THEMES)) {
      const tab = await browser.newPage();
      const errors = [];
      tab.on("pageerror", (error) => errors.push(String(error)));
      await tab.setViewport({
        width: options.width,
        height: options.height,
        deviceScaleFactor: options.scale,
      });
      await tab.goto(
        `http://127.0.0.1:${server.address().port}/?theme=${theme}&size=${size}`
      );
      await tab.waitForFunction(() => window.anchors, {
        timeout: 60_000,
      });
      if (errors.length) throw new Error(errors.join("\n"));

      const shot = await tab.screenshot({ type: "png" });
      const file = `${root}public/hero/${PACK}-${name}-${size}`;
      for (const [type, info] of [
        [
          "avif",
          await sharp(shot)
            .avif({ quality: options.quality, effort: 8 })
            .toFile(`${file}.avif`),
        ],
        [
          "webp",
          await sharp(shot)
            .webp({ quality: options.quality + 20, effort: 6 })
            .toFile(`${file}.webp`),
        ],
      ]) {
        console.log(
          `${PACK}-${name}-${size}.${type}  ${(info.size / 1024).toFixed(1)} KB`
        );
      }

      // Label anchors, as offsets from the horizontal centre of the hero
      const { station, pad } = await tab.evaluate(() => window.anchors);
      const label = (text, { x, y }, below) => ({
        text,
        x: Math.round(x - options.width / 2),
        y: Math.round(y),
        below,
      });
      labels[size] = [label("LC-01", pad, true), label("ISS", station, false)];
      await tab.close();
    }
  }
  await writeFile(
    `${root}src/components/site/home/poster-labels.json`,
    `${JSON.stringify(labels, null, 2)}\n`
  );
} finally {
  await browser.close();
  server.close();
}
