// Fails if the home city or its coordinates are written anywhere in the app code.
// They belong in src/site.config.ts only. Content, docs and posts are not checked.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const config = readFileSync("src/site.config.ts", "utf8");
const read = (pattern) => config.match(pattern)[1];
const city = read(/city: "([^"]+)"/);
const lat = read(/lat: (-?[\d.]+)/);
const lon = read(/lon: (-?[\d.]+)/);
const round = (value) => Math.abs(Number(value)).toFixed(2);

const forbidden = [city, lat, lon, `${round(lat)}°`, `${round(lon)}°`].map(
  (text) => text.toLowerCase()
);

let found = 0;
for (const root of ["src/app", "src/components"]) {
  for (const file of readdirSync(root, { recursive: true })) {
    if (!/\.(tsx?|css|scss|json|svg|mdx?)$/.test(file)) continue;
    if (/\.test\./.test(file)) continue;
    const path = join(root, file);
    if (statSync(path).isDirectory()) continue; // a route such as notes.json
    readFileSync(path, "utf8")
      .split("\n")
      .forEach((line, i) => {
        const hit = forbidden.find((text) => line.toLowerCase().includes(text));
        if (!hit) return;
        found += 1;
        console.error(`${path}:${i + 1} contains "${hit}"`);
      });
  }
}

if (found) {
  console.error(
    `\n${found} found. Read the city from src/site.config.ts instead.`
  );
  process.exit(1);
}
console.log(`No mention of ${city} or its coordinates outside the config.`);
