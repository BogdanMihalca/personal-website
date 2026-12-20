/**
 * Products and case studies. Facts about the products come from their own
 * repositories. Case studies have no write-up until Bogdan supplies text
 * that is cleared: never add client names, numbers or outcomes here.
 */
export interface WorkItem {
  slug: string;
  kind: "product" | "case-study";
  name: string;
  platforms: string;
  summary: string;
  /** One line in the personal voice, on the home page */
  aside?: string;
  /** The product's own colour, for the glow behind its demo */
  color?: string;
  stack: string[];
  /** The live product */
  url?: string;
  problem?: string[];
  built?: string[];
  /** Rows of the diagram, from what people use down to what it stands on */
  architecture?: { caption: string; layers: string[][] };
  decisions?: { title: string; text: string }[];
  outcome?: string;
}

export const products: WorkItem[] = [
  {
    slug: "wealthdash",
    kind: "product",
    name: "WealthDash",
    platforms: "Web · iOS",
    url: "https://wealthdash.app",
    summary:
      "Multi-currency personal finance and wealth tracking. Money lives in pockets, and every total stays honest when currencies move.",
    aside: "Built because spreadsheets lied to me.",
    color: "var(--wd)",
    stack: ["React", "React Native", "Swift", "NestJS", "GraphQL", "Postgres"],
    problem: [
      "Most money apps open by asking for your bank login. I wanted one that never does, and that still copes with a life lived in more than one currency.",
      "So WealthDash starts from accounts you keep yourself, each in its own currency, and does the adding up.",
    ],
    built: [
      "A web app and a phone app on one API, so both work from the same numbers.",
      "Accounts in any currency, with budgets, goals, recurring transactions and investments on top.",
      "Receipt capture on the phone, and a weekly recap in plain language.",
      "Home Screen and Lock Screen widgets for iOS, written in Swift.",
    ],
    architecture: {
      caption: "Three clients, one typed API",
      layers: [
        ["Web app · React", "Phone app · React Native", "iOS widgets · Swift"],
        ["GraphQL API · NestJS"],
        ["Postgres", "Exchange rates", "Language model"],
      ],
    },
    decisions: [
      {
        title: "Decimals, never floats",
        text: "Balances are fixed-precision numbers in the database and go through a decimal library when they are converted. It makes the code wordier. It also keeps rounding errors out of the totals.",
      },
      {
        title: "One schema, two generated clients",
        text: "The API schema is the source of truth, and both apps generate their types from it. The price is a regeneration step after every schema change.",
      },
      {
        title: "Exchange rates kept in memory",
        text: "The latest rates are stored, then loaded when the server starts, so a conversion never waits for an outside service. The figures are as fresh as the last fetch, not the last second.",
      },
      {
        title: "React Native for the app, Swift for the widgets",
        text: "One codebase covers the app itself. Widgets need to feel native and load instantly, so those are written in Swift.",
      },
    ],
    outcome: "Live at wealthdash.app.",
  },
  {
    slug: "planflip",
    kind: "product",
    name: "PlanFlip",
    platforms: "Web",
    url: "https://planflip.app",
    summary:
      "Planning poker for agile teams, with an AI that explains why the estimates disagree instead of just averaging them.",
    aside: "Built because the 13 usually knew something.",
    color: "var(--pf)",
    stack: ["React", "WebSockets", "LLM", "Express", "Postgres"],
    problem: [
      "Planning poker usually ends in an average. Four people say 5, one says 13, and the team writes down 8.",
      "The 13 is the interesting part. Somebody has seen something, and the average throws it away.",
    ],
    built: [
      "Live rooms where votes stay face down until everyone flips at once. Guests join with a room code.",
      "EstimatorBot, an AI that sits at the table, suggests story points, challenges bias and drafts the summary.",
      "Jira sync: pull the sprint in, push the final estimates back.",
      "An MCP server, so a team's coding agents can join a room and vote too.",
    ],
    architecture: {
      caption: "One room, shared by people and agents",
      layers: [
        ["Web app · React", "Coding agents · MCP"],
        ["Room server · Express and Socket.IO"],
        ["Postgres", "Language model", "Jira"],
      ],
    },
    decisions: [
      {
        title: "The bot is a player, not the referee",
        text: "EstimatorBot votes and argues its case like anyone else. The team still decides. That makes it easier to ignore, which is the point.",
      },
      {
        title: "Past tickets before opinions",
        text: "The bot gets similar tickets and their final estimates with each request, so it can point at history. It is only as good as the history a team has.",
      },
      {
        title: "A slow model must not hold up the room",
        text: "Long tickets are trimmed before they reach the model, and a request that takes more than 30 seconds is dropped. Sometimes the bot misses a round. The meeting does not.",
      },
    ],
    outcome: "Live at planflip.app.",
  },
];

export const caseStudies: WorkItem[] = [
  {
    slug: "mapbox-migration",
    kind: "case-study",
    name: "Mapbox migration",
    platforms: "Web",
    summary:
      "Client work, name withheld. The write-up is pending clearance, so for now a small demo shows the core idea.",
    stack: [],
  },
  {
    slug: "fintech-platform",
    kind: "case-study",
    name: "Fintech platform",
    platforms: "Web",
    summary:
      "Client work, name withheld. The write-up is pending clearance, so for now a small demo shows the core idea.",
    stack: [],
  },
];

export const work = [...products, ...caseStudies];

export const findWork = (slug: string) =>
  work.find((item) => item.slug === slug);
