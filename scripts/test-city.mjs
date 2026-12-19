// Moves the site to Lisbon in a temporary copy, builds it and checks the home
// page. Needs DATABASE_URL to point at a test database. .env files are not copied.
import { spawn, spawnSync } from "node:child_process";
import {
  constants,
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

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
  previousCities: ["Oradea"],
  scene: { pack: null as string | null, summary: "A folded-paper city by the sea." },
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
  // The generic 3D city is checked here too once the live scene exists (Phase 3)
} catch (error) {
  failed += 1;
  console.error(error.message);
} finally {
  server?.kill();
  rmSync(copy, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
