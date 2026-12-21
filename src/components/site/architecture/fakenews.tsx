import { Box, Chips, Steps, Wire, Zone } from "./parts";

/** Accuracy on the improved dataset, from the dissertation */
const RACE = [
  { name: "NB", value: 82.92 },
  { name: "LR", value: 90.88 },
  { name: "SVM", value: 94.65 },
  { name: "BERT", value: 96.53 },
  { name: "RoBERTa", value: 94.43 },
];

/** What the worker hands back for one paragraph, from a saved result */
const OUTPUT = [
  ["fake_news", 0.59],
  ["misinformation", 98.93],
  ["propaganda", 0.1],
  ["real_news", 0.25],
  ["satire", 0.13],
] as const;

/** Trained once, offline; then all the reading happens in the browser */
export function FakeNewsArchitecture() {
  return (
    <div className="arch-flow">
      <Zone name="1 · Offline, in Python, once">
        <Steps
          className="arch-pipeline"
          seconds={1.1}
          items={[
            "Scrape · requests, BeautifulSoup",
            "Clean and balance · fastText, oversampling",
            "Fine-tune · PyTorch",
            "Benchmark five models",
            "Export · quantized ONNX",
          ]}
        />
        <div className="mt-3 grid gap-3 md:grid-cols-[1.3fr_1fr]">
          <Box
            title="Benchmark"
            tech="Accuracy, improved dataset"
            tone="--roof"
          >
            <ul className="arch-race" aria-hidden>
              {RACE.map(({ name, value }) => (
                <li key={name} data-win={name === "BERT" || undefined}>
                  <span>{name}</span>
                  <i style={{ width: `${(value - 75) * 4}%` }} />
                  <span className="num">{value}%</span>
                </li>
              ))}
            </ul>
          </Box>
          <Box
            title="Hugging Face"
            tech="bert-base-multilingual-cased · 5 labels · ONNX"
            tone="--gold"
          >
            <p className="arch-note">The winner is published once</p>
          </Box>
        </div>
      </Zone>

      <Wire label="Downloaded once, then cached in the browser" />
      <div className="arch-cache" aria-hidden>
        <i />
        <span className="num" />
      </div>

      <Zone name="2 · In the reader's browser">
        <div className="grid items-stretch md:grid-cols-[1fr_auto_1fr]">
          <Box
            title="Main thread"
            tech="Next.js 14 · React · Recharts · shadcn/ui"
            tone="--sea"
          >
            <div className="flex items-center gap-3" aria-hidden>
              <span className="arch-spinner" />
              <span className="arch-note !mt-0">
                Still smooth while it reads
              </span>
            </div>
          </Box>
          <Wire
            across
            flow="both"
            label="text → · ← probabilities"
            speed={1.6}
          />
          <Box
            strong
            title="Web Worker"
            tech="Transformers.js · ONNX · one shared pipeline"
            tone="--roof"
          >
            <ul className="arch-softmax" aria-hidden>
              {OUTPUT.map(([label, value]) => (
                <li key={label}>
                  <span className="num">{label}</span>
                  <i style={{ width: `${Math.max(2, value)}%` }} />
                </li>
              ))}
            </ul>
            <p className="arch-note">Softmax over the logits</p>
          </Box>
        </div>
      </Zone>

      <Wire flow="up" label="Article text, for web addresses only" />

      <Zone name="3 · Server, for web addresses">
        <Steps
          seconds={1}
          items={[
            "Link",
            "Google Safe Browsing",
            "Cheerio, several selectors",
            "Clean article text",
          ]}
        />
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Box title="Neon PostgreSQL" tech="Serverless · Prisma" tone="--hill">
            <p className="arch-note">Dataset and reader feedback</p>
          </Box>
          <Box
            title="NextAuth v5"
            tech="Google or password · roles"
            tone="--hill"
          >
            <Chips items={["Sign-in", "Roles for curators"]} />
          </Box>
        </div>
      </Zone>
    </div>
  );
}
