import { home, person } from "@/site.config";

const art = String.raw`
        .            *                 .
   ___________      _|_      ___________
  |__|__|__|__|====[ o ]====|__|__|__|__|
  |__|__|__|__|     /|\     |__|__|__|__|
        *          /_|_\          .
`;

const blue = "color:#6f93ff;font-family:monospace";
const plain = "font-family:monospace";
const dim = "color:#8a97a8;font-family:monospace";
const bold = "font-family:monospace;font-weight:bold";

// Runs once, when the module loads
console.log(
  `%c${art}%c
Hello, Bună, Hola.

I'm ${person.firstName}. I build web things in ${home.city}, and this site is
one of them: Next.js, React, three.js and a Postgres database. The ISS
up there is the real one, by the way. It moves when it does.

%cSince you're poking around, a few things not in the menu:%c
  ~  or type gs        the station console (it knows sudo)
  Cmd / Ctrl + K       look around
  Alt + X              x-ray: what each part of the page is made of
  ↑ ↑ ↓ ↓ ← → ← → B A  gravity becomes a suggestion
  add .md to a note    the same note as Markdown, for you or your LLM

%cOr just type  hire  here.%c Yes, as it is. No brackets.
`,
  blue,
  plain,
  bold,
  plain,
  bold,
  dim
);

/** Words that answer when typed bare into the console */
const answers: Record<string, () => void> = {
  hire: () =>
    console.log(
      `%cRequest received, and the console never lies.%c
Write to ${person.email} with what you are building.
A human reads it. The same one who hid this here.`,
      bold,
      plain
    ),
  coffee: () =>
    console.log(
      String.raw`%c   ( (
    ) )
  ........
  |      |]
  \      /
   '----'%c
418: I'm a teapot. Ask for  hire  instead, the coffee comes with it.`,
      blue,
      plain
    ),
};

for (const [word, answer] of Object.entries(answers)) {
  if (word in window) continue;
  Object.defineProperty(window, word, {
    configurable: true,
    get() {
      answer();
      return "📡";
    },
  });
}
