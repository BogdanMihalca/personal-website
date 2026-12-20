// Moves the site to Lisbon in a temporary copy, builds it and checks the home
// page. Needs DATABASE_URL to point at a test database. .env files are not copied.
import { spawn, spawnSync } from "node:child_process";
import {
  constants,
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import puppeteer from "puppeteer-core";

/** The generic 3D city draws, and no label names a landmark. Needs Chrome. */
async function checkScene(url) {
  const chrome = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
  ].find((path) => path && existsSync(path));
  if (!chrome) {
    console.log("SKIP the 3D scene: no Chrome found, set CHROME_PATH");
    return;
  }
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    // Servers have no graphics card
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 1200 });
    await page.goto(url);
    const live = await page
      .waitForSelector('[data-scene="live"]', { timeout: 60_000 })
      .then(
        () => true,
        () => false
      );
    check(live, "the generic 3D scene draws");
    const labels = await page.$$eval("[data-scene] > .label", (elements) =>
      elements.map((element) => element.textContent).filter(Boolean)
    );
    check(
      labels.length === 2 && /^ISS/.test(labels[0]) && /LC-01/.test(labels[1]),
      `only the ISS and the pad have labels: ${labels.join(", ")}`
    );
    if (process.env.SCREENSHOT) {
      await page.screenshot({ path: process.env.SCREENSHOT });
    }
  } finally {
    await browser.close();
  }
}

if (!process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL to a test database first.");
  process.exit(1);
}

const PORT = process.env.PORT ?? "3456";
const copy = mkdtempSync(join(tmpdir(), "city-test-"));
let server;
let failed = 0;
const check = (ok, name) => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
};

try {
  cpSync(process.cwd(), copy, {
    recursive: true,
    verbatimSymlinks: true,
    mode: constants.COPYFILE_FICLONE,
    filter: (path) => !/^(\.env.*|\.git|\.next)$/.test(basename(path)),
  });

  const file = join(copy, "src/site.config.ts");
  const config = readFileSync(file, "utf8");
  const moved = config.replace(
    /export const home = \{[\s\S]*?\n\};/,
    `export const home = {
  city: "Lisbon",
  code: "LIS",
  country: "PT",
  lat: 38.7223,
  lon: -9.1393,
  timeZone: "Europe/Lisbon",
  previousCities: [{ city: "Oradea", lat: 47.0465, lon: 21.9189 }],
  scene: { pack: null as string | null, summary: "A model city by the sea." },
};`
  );
  if (moved === config)
    throw new Error("Could not find the home entry in the config");
  writeFileSync(file, moved);

  const env = {
    ...process.env,
    AUTH_SECRET: process.env.AUTH_SECRET ?? "test-only",
  };
  const next = join(copy, "node_modules/next/dist/bin/next");
  const build = spawnSync(process.execPath, [next, "build"], {
    cwd: copy,
    env,
    encoding: "utf8",
  });
  if (build.status !== 0) {
    throw new Error(`The build failed:\n${build.stdout}\n${build.stderr}`);
  }

  server = spawn(process.execPath, [next, "start", "-p", PORT], {
    cwd: copy,
    env,
    stdio: "ignore",
  });
  const url = `http://localhost:${PORT}`;
  for (let i = 0; i < 150; i += 1) {
    if (
      await fetch(`${url}/api/healthcheck`).then(
        (r) => r.ok,
        () => false
      )
    )
      break;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  const html = await (await fetch(url)).text();
  check(html.includes("GS-LIS"), "the status bar says GS-LIS");
  check(html.includes("38.72°N 9.14°W"), "the coordinates are Lisbon's");
  check(
    /<title>[^<]*Lisbon<\/title>/.test(html),
    "the page title names Lisbon"
  );
  check(
    html.includes('"addressLocality":"Lisbon"'),
    "the JSON-LD address is Lisbon"
  );
  check(
    !/barcelona|GS-BCN|\/hero\//i.test(html),
    "nothing from Barcelona is left"
  );
  check(
    !/Sagrada|Gl[oò]ries|Tibidabo|Montju[iï]c|Hotel W/i.test(html),
    "no Barcelona landmark is named"
  );
  await checkScene(url);
} catch (error) {
  failed += 1;
  console.error(error.message);
} finally {
  server?.kill();
  rmSync(copy, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
