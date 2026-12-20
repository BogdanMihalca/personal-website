/**
 * Products and case studies. Facts about the products come from their own
 * repositories and live sites. Case studies have no write-up until Bogdan
 * supplies text that is cleared: never add client names, numbers or outcomes here.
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
  /** Key product facts shown right beneath the interactive workspace */
  highlights?: { label: string; value: string }[];
  problem?: string[];
  built?: (string | { title: string; text: string })[];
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
    platforms: "Web · iOS · Android",
    url: "https://wealthdash.app",
    summary:
      "Multi-currency personal finance and investment tracking that never asks for your bank password. Log expenses in plain words or from a receipt, and keep every total honest across currencies.",
    aside: "Built because spreadsheets lied to me.",
    color: "var(--wd)",
    stack: [
      "React",
      "React Native",
      "Swift",
      "TypeScript",
      "NestJS",
      "GraphQL",
      "Postgres",
    ],
    highlights: [
      { label: "Privacy", value: "No bank logins · EU servers in Finland" },
      { label: "Capture", value: '"coffee 4.50", CSV or camera receipt' },
      { label: "Scope", value: "Multi-currency, ETFs and term deposits" },
      { label: "Plans", value: "Free forever, Plus and Pro (no ads)" },
    ],
    problem: [
      "Most money apps open by asking for your bank login. Connections break every few weeks, your credentials sit with an aggregator, and transfers between your own EUR, USD or RON accounts still get misread as spending.",
      "Spreadsheets keep your login private, but nobody updates a spreadsheet at a shop counter. Most budget apps get abandoned within three weeks because logging feels like admin work.",
      "So WealthDash starts from accounts you keep yourself, each in its own currency. You type \"coffee 4.50\", snap a receipt or import a CSV, and the app does the adding up.",
    ],
    built: [
      {
        title: "Multi-currency accounts and cashflow",
        text: "Cash, bank, savings and brokerage accounts sit side by side in EUR, USD, GBP, RON, CHF and more, with daily exchange rates and clear income-to-expense flows.",
      },
      {
        title: "Quick text entry and receipt OCR",
        text: "Type \"coffee 4.50\" in your own language or point the phone camera at a paper receipt. AI fills in the merchant, amount and category.",
      },
      {
        title: "Weekly recaps and a Financial Copilot",
        text: "Twenty AI features explain what moved and why: weekly plain-word summaries, a copilot for asking questions about your own data, a What-If simulator and 14-day safe-to-spend forecasts.",
      },
      {
        title: "Subscription and price-hike radar",
        text: "Spots recurring bills, double charges and quiet subscription price increases before they renew, alongside monthly budgets that roll surpluses over.",
      },
      {
        title: "Investments and term deposits",
        text: "Tracks stocks, ETFs, bonds and term deposits next to everyday cash. Term deposits accrue interest day by day up to their maturity date.",
      },
      {
        title: "Savings goals with pacing",
        text: "Sets target dates and calculates how much per month each goal needs, whether it is an emergency fund or a one-month trip.",
      },
      {
        title: "Streaks, XP and Calm Mode",
        text: "Daily streaks, freeze shields and badges help keep the logging habit alive past week three. If you prefer quiet, Calm Mode and mobile Privacy Mode turn the game parts and balances off.",
      },
      {
        title: "Web, iOS, Android and Swift widgets",
        text: "One account across the web dashboard and the mobile app, with Face ID lock, native Swift widgets on iOS, two-factor auth, CSV or JSON export, and EU hosting in Finland.",
      },
    ],
    architecture: {
      caption: "Web, mobile and native Swift widgets over one typed GraphQL API",
      layers: [
        [
          "Web app · React",
          "iOS & Android · React Native",
          "iOS widgets · Swift",
        ],
        ["Typed GraphQL API · NestJS"],
        [
          "Postgres · EU (Finland)",
          "In-memory exchange rates",
          "Receipt OCR & language model",
        ],
      ],
    },
    decisions: [
      {
        title: "No bank connections to break",
        text: "Leaving bank aggregators out removes the biggest security risk and the most common source of broken syncs. The price is that manual entry had to take less than five seconds.",
      },
      {
        title: "Decimals do the maths, AI writes the words",
        text: "Balances are fixed-precision numbers in Postgres and go through a decimal library on every conversion. The language model only receives finished numbers to explain, so it cannot invent a total.",
      },
      {
        title: "One schema, native Swift for widgets",
        text: "The GraphQL schema is the source of truth, and both the web and React Native apps generate types from it. Home Screen and Lock Screen widgets are written in Swift so they load right away.",
      },
      {
        title: "Exchange rates kept in memory",
        text: "The latest rates are stored, then loaded into memory when the server starts, so converting currencies never waits on an outside API.",
      },
    ],
    outcome:
      "Live at wealthdash.app on Web, iOS and Android. Paid for by Plus and Pro subscriptions alongside a free plan, with no ads and no data sold.",
  },
  {
    slug: "planflip",
    kind: "product",
    name: "PlanFlip",
    platforms: "Web · MCP · Jira",
    url: "https://planflip.app",
    summary:
      "Real-time planning poker for engineering teams. Syncs two ways with Jira, brings an AI player to question why estimates disagree, and lets coding agents vote over MCP.",
    aside: "Built because the 13 usually knew something.",
    color: "var(--pf)",
    stack: [
      "React",
      "TypeScript",
      "WebSockets",
      "MCP",
      "Atlassian OAuth",
      "Express",
      "Postgres",
      "LLM",
    ],
    highlights: [
      { label: "Flow", value: "Deal, vote, flip and push back to Jira" },
      { label: "AI player", value: "EstimatorBot with 5 personalities" },
      { label: "Agents", value: "MCP keys so coding agents can vote" },
      { label: "Decks", value: "Fibonacci, PR Friction and AI Sessions" },
    ],
    problem: [
      "Planning poker usually ends in an average. Four people say 5, one says 13, and the team writes down 8 to keep the meeting moving.",
      "The 13 is the interesting part. Somebody has spotted an auth edge case, a migration or a risky blast radius, and averaging throws that warning away. Meanwhile, teams now hand real sprint tickets to AI coding agents that have no seat at the table.",
    ],
    built: [
      {
        title: "Live poker table and room chat",
        text: "Votes stay face down around the felt table until everyone flips at once, with live chat, @mentions and reactions beside it. Guests join with a six-character room code.",
      },
      {
        title: "Two-way Jira sync",
        text: "Connects through Atlassian OAuth to pull the sprint backlog in and write the agreed story points back to Jira in one click.",
      },
      {
        title: "EstimatorBot at the table",
        text: "An AI participant that pre-estimates tickets from past rounds, plays Devil's Advocate on outliers, replies in chat and comes with five personalities, including Torvalds.",
      },
      {
        title: "MCP seats for coding agents",
        text: "Workspace keys expose the room as an MCP server so tools like Claude Code, Cursor or Devin can read the ticket queue and cast votes alongside the team.",
      },
      {
        title: "Decks built for software work",
        text: "Alongside standard Fibonacci cards, teams can score PR review friction (context weight and blast radius) or size work in AI coding sessions.",
      },
      {
        title: "Velocity and alignment stats",
        text: "A team dashboard tracks consensus trends, AI accuracy, time saved across sprints, token costs and player XP levels.",
      },
    ],
    architecture: {
      caption: "One live room shared by engineers, Jira and MCP coding agents",
      layers: [
        ["Web poker room · React", "Coding agents · MCP"],
        ["Room & MCP server · Express and WebSockets"],
        ["Postgres", "Jira · Atlassian OAuth", "EstimatorBot · LLM"],
      ],
    },
    decisions: [
      {
        title: "The bot is a player, not the referee",
        text: "EstimatorBot votes and argues its case in chat like anyone else. The team still decides. That makes it easy to overrule, which is the point.",
      },
      {
        title: "MCP instead of a repo crawler",
        text: "Rather than asking companies to hand full Git access to a planning tool, an MCP server lets the coding agent they already run locally bring its own codebase context and vote.",
      },
      {
        title: "Past tickets before opinions",
        text: "The bot gets similar finished tickets and their final story points with each prompt so it can point at the team's own history. It is only as good as the history a team has.",
      },
      {
        title: "A slow model must not hold up the room",
        text: "Long Jira tickets are trimmed before they reach the model, and any call taking too long is dropped. Sometimes the bot misses a round. The meeting does not.",
      },
    ],
    outcome:
      "Live at planflip.app with a free tier for unlimited rooms (plus 10 EstimatorBot rounds a month) and a Pro plan for automatic pre-estimates, all bot personalities and MCP agent keys.",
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
