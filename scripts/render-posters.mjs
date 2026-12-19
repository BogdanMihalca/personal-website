// Renders the hero posters to public/hero/. Run "npm run render-posters" after
// changing the scene or a landmark pack, and commit the result with the change.
//
// Needs Chrome (set CHROME_PATH if it is not in the usual place). It renders the
// design prototype for now; Phase 3 points it at the production scene.
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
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
  desktop: { width: 2560, height: 600, scale: 1.5, time: 19.5, quality: 50 },
  phone: { width: 719, height: 380, scale: 2, time: 19.5, quality: 50 },
};
const THEMES = { chalk: "light", obsidian: "dark" };
const PAGE = { light: "#f9f9f8", dark: "#0d0f12" };

const page = (theme, { width, height }) => `<!doctype html>
<html data-theme="${theme}"><style>
  body{margin:0;background:${PAGE[theme]}}
  #scene{position:relative;width:${width}px;height:${height}px}
  canvas{width:100%;height:100%;display:block}
  .labels{position:absolute;inset:0;visibility:hidden}
  .lbl{position:absolute;left:0;top:0}
</style><body><div id="scene"><canvas></canvas><div class="labels"></div></div>
<script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script>
<script type="module" src="/scene.js"></script></body></html>`;

const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  try {
    if (url.pathname === "/") {
      response.setHeader("content-type", "text/html");
      response.end(
        page(url.searchParams.get("theme"), SIZES[url.searchParams.get("size")])
      );
      return;
    }
    const file =
      url.pathname === "/scene.js"
        ? "docs/redesign/mockups/ground-station-3d-scene.js"
        : `node_modules/three/build/${url.pathname.replace(/^\/three\/|\.\./g, "")}`;
    const body = await readFile(root + file);
    response.setHeader("content-type", "text/javascript");
    response.end(body);
  } catch {
    response.statusCode = 404;
    response.end();
  }
}).listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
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
        `http://127.0.0.1:${server.address().port}/?theme=${theme}&size=${size}&t=${options.time}`
      );
      await tab.waitForFunction(() => document.body.dataset.ready === "1", {
        timeout: 60_000,
      });
      if (errors.length) throw new Error(errors.join("\n"));

      const shot = await tab.screenshot({ type: "png" });
      const file = `${root}public/hero/${PACK}-${name}-${size}`;
      for (const [type, info] of [
        ["avif", await sharp(shot).avif({ quality: options.quality, effort: 8 }).toFile(`${file}.avif`)],
        ["webp", await sharp(shot).webp({ quality: options.quality + 20, effort: 6 }).toFile(`${file}.webp`)],
      ]) {
        console.log(`${PACK}-${name}-${size}.${type}  ${(info.size / 1024).toFixed(1)} KB`);
      }

      // Label anchors, as offsets from the horizontal centre of the hero
      labels[size] = await tab.evaluate(() => {
        const middle = document.getElementById("scene").clientWidth / 2;
        return [...document.querySelectorAll(".lbl")]
          .filter((el) => el.classList.contains("a") || el.classList.contains("pad"))
          .map((el) => {
            const [x, y] = el.style.transform.match(/-?[\d.]+/g).map(Number);
            const below = el.classList.contains("b");
            return {
              text: below ? "LC-01" : "ISS",
              x: Math.round(x - middle),
              y: Math.round(y),
              below,
            };
          });
      });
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
