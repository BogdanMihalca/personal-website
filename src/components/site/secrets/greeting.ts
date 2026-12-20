import { person, station } from "@/site.config";

const art = String.raw`
   ___________       _       ___________
  |__|__|__|__|     | |     |__|__|__|__|
  |__|__|__|__|=====|_|=====|__|__|__|__|
  |__|__|__|__|    /___\    |__|__|__|__|
`;

// Runs once, when the module loads
console.log(
  `%c${art}%c
Hello, Bună, Hola.

You found the ground station (${station}). It runs on Next.js, React,
three.js and Postgres, and the ISS above is in its real position.
Press Cmd or Ctrl + K to look around, or ~ for something older.

${person.email}
`,
  "color:#6f86ff;font-family:monospace",
  "font-family:monospace"
);
