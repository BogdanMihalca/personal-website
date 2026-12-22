/**
 * Products and case studies. Facts about the products come from their own
 * repositories and live sites. Case studies use only the text Bogdan supplied
 * (20 Dec 2026): never add client names, numbers or outcomes beyond it.
 */
export interface WorkItem {
  slug: string;
  kind: "product" | "case-study";
  /** What it is, when not an indie product, e.g. "Dissertation project" */
  role?: string;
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
  /** How it is put together: drawn by its own diagram, explained part by part */
  architecture?: { caption: string; parts: { name: string; text: string }[] };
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
      "React 19",
      "React Native · Expo",
      "Swift · WidgetKit",
      "TypeScript",
      "NestJS",
      "GraphQL · Apollo",
      "Postgres · Drizzle",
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
      'So WealthDash starts from accounts you keep yourself, each in its own currency. You type "coffee 4.50", snap a receipt or import a CSV, and the app does the adding up.',
    ],
    built: [
      {
        title: "Multi-currency accounts and cashflow",
        text: "Cash, bank, savings and brokerage accounts sit side by side in EUR, USD, GBP, RON, CHF and more, with daily exchange rates and clear income-to-expense flows.",
      },
      {
        title: "Quick text entry and receipt OCR",
        text: 'Type "coffee 4.50" in your own language or point the phone camera at a paper receipt. ML Kit reads it on the device, and AI fills in the merchant, amount and category.',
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
        text: "One account across the web dashboard, an installable PWA that works offline, and the mobile app, with a biometric lock, changes queued while offline, push notifications, native WidgetKit widgets on iOS, TOTP two-factor auth, CSV and XLSX statement imports, CSV or JSON export, and EU hosting in Finland.",
      },
    ],
    architecture: {
      caption: "One GraphQL schema, and two apps typed from it",
      parts: [
        {
          name: "wealthdash-api",
          text: "NestJS, Apollo Server and Express 5. The code-first schema is the single source of truth, behind query depth and complexity limits, rate limiting, Cloudflare Turnstile and Passport auth: rotating JWT refresh tokens, Google, Apple and Facebook sign-in, and TOTP 2FA. REST endpoints take the billing webhooks, and cron jobs refresh exchange rates and post recurring transactions.",
        },
        {
          name: "Types from the schema",
          text: "Both apps talk to the API through Apollo Client, with their types and hooks generated by GraphQL Codegen. No DTO is written twice, and a breaking change fails the build instead of the app.",
        },
        {
          name: "wealthdash-ui",
          text: "React 19, Vite, Tailwind CSS v4 and Radix / shadcn. A drag-and-drop dashboard grid (react-grid-layout), Recharts, CSV and XLSX statement imports, and offline caching as a PWA through Workbox.",
        },
        {
          name: "wealthdash-mobile",
          text: "React Native and Expo Router on iOS and Android. WidgetKit extensions on iOS, ML Kit text recognition on the device for receipts and statements, a biometric lock, a queue for changes made offline, and push notifications.",
        },
        {
          name: "Data",
          text: "PostgreSQL through Drizzle ORM, with every amount in Decimal.js so money is exact.",
        },
        {
          name: "AI, billing, languages and monitoring",
          text: "An OpenAI-powered copilot, and one plan synced across Paddle on the web and RevenueCat in the app stores. Both apps are translated through i18n. PostHog watches how the product is used, and Sentry catches errors and slow screens.",
        },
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
        title: "Two stores, one plan",
        text: "The web sells through Paddle and the phones through RevenueCat in-app purchases. Both feed one entitlement in the API, so Plus bought on an iPhone is Plus on the web too.",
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
      "React 19",
      "TypeScript",
      "Zustand",
      "Socket.io",
      "Express 5",
      "Prisma 7",
      "Postgres",
      "MCP",
      "Atlassian OAuth",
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
      caption:
        "One server, two lanes: plain REST, and a live room over WebSockets",
      parts: [
        {
          name: "One monorepo",
          text: "planflip-ui, planflip-api and a shared package of domain and event types, with strict TypeScript end to end, so the client and the server agree on every event.",
        },
        {
          name: "planflip-ui",
          text: "React 19, Vite 8, Tailwind CSS v4 and shadcn/ui. Zustand works as a state machine driven by socket events, Framer Motion and dnd-kit give the table its physics, and Recharts draws alignment and accuracy.",
        },
        {
          name: "One Express 5 server",
          text: "One port for HTTP and WebSockets. REST handles the stateless work: auth, dashboards, the Jira proxy and billing. Socket.io 4 runs the life of a room: presence, voting rounds, consensus, and XP and achievements.",
        },
        {
          name: "EstimatorBot and MCP",
          text: "The bot runs inside the server and reacts to room events like a teammate: it reads the ticket, votes, challenges split estimates and sums up the discussion. An MCP server at /mcp lets outside AI agents join rooms and work on tickets.",
        },
        {
          name: "Data and integrations",
          text: "PostgreSQL through Prisma 7. Jira Cloud over Atlassian OAuth 2.0 (3LO): a live JQL search proxy, story points written back, and a daily Atlassian GDPR job. Paddle webhooks are checked against their raw-body signature and reconciled every hour.",
        },
        {
          name: "Guests and safety",
          text: "Guests get short-lived JWT sessions, and their personal data is anonymised after 48 hours without breaking the voting history. Double-submit CSRF cookies, tiered rate limits, Pino logs, PostHog and Sentry.",
        },
      ],
    },
    decisions: [
      {
        title: "Only what must be live goes over the socket",
        text: "Dashboards, billing and the Jira proxy stay plain REST, easy to cache and to test. The socket carries only the room: who is there, the votes and the flip.",
      },
      {
        title: "Guests are forgotten on schedule",
        text: "Anyone can join with a room code, no account needed. After 48 hours a background job anonymises their personal data, and the team keeps the votes for its history.",
      },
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
  {
    slug: "fake-news-detector",
    kind: "product",
    role: "Dissertation project",
    name: "Fake News Detector",
    platforms: "Web · Romanian",
    url: "https://ai-fake-news-ro.vercel.app",
    summary:
      "My dissertation: a fine-tuned BERT model that reads Romanian news and says whether it is real, and if not, what kind of fake it is: misinformation, propaganda, satire or plain fake news. Paste a text or a web address, and the model runs right in your browser.",
    aside: "Built because Romanian had almost no tools for this.",
    color: "var(--roof)",
    stack: [
      "Python",
      "PyTorch",
      "BERT",
      "scikit-learn",
      "ONNX",
      "Transformers.js",
      "Next.js",
      "Neon Postgres",
    ],
    highlights: [
      { label: "Dataset", value: "2,194 Romanian articles" },
      { label: "Labels", value: "Real news and four kinds of fake" },
      { label: "Best model", value: "BERT, 96.53% accuracy" },
      { label: "Runs", value: "In the browser, no GPU server" },
    ],
    problem: [
      "Fake news and misinformation spread fastest on social media, and readers need a quick way to check what they come across online.",
      "For Romanian this is harder than for English: there are few datasets and few tools. The one open dataset I found, FakeRom, has 838 articles, most of them real news, with only a small share of fake ones split into satire, propaganda, misinformation and other nuances. Some of its articles are also dated, and they come from many sources and domains.",
    ],
    built: [
      {
        title: "A scraper for journalist-checked articles",
        text: "Veridica publishes articles analysed by real journalists, each with its nuance. A Python scraper with requests and BeautifulSoup collected 1,356 of them, in parallel threads. Together with FakeRom that makes 2,194 articles.",
      },
      {
        title: "Cleaning and balancing the data",
        text: "Text is lowercased and stripped of special and single characters. The smaller classes get new samples through synonym replacement with Romanian fastText embeddings, and RandomOverSampler then evens out every class.",
      },
      {
        title: "Fine-tuning BERT",
        text: "bert-base-multilingual-cased, fine-tuned for five epochs on texts of up to 128 tokens, on the Mac's GPU through Metal. It returns a probability for each of the five labels, and went to Hugging Face as a quantised ONNX model.",
      },
      {
        title: "Five models, side by side",
        text: "Naive Bayes, logistic regression, SVM, BERT and RoBERTa, each trained on FakeRom alone and on the improved dataset, and scored on accuracy, precision, recall, F1 and log loss.",
      },
      {
        title: "The web app",
        text: "Next.js 14 and TypeScript. Transformers.js downloads the model once, caches it and runs it in a Web Worker, and the result comes back as a radar and a bar for each label. For a web address, API routes first check the link with Google Safe Browsing and pull the article out with Cheerio. Readers can say whether the result is right, and signed-in curators keep the dataset up to date.",
      },
    ],
    architecture: {
      caption: "Trained once in Python, then run in the reader's browser",
      parts: [
        {
          name: "Training, offline",
          text: "Python scrapers and preprocessing build and balance about 2,200 labelled Romanian articles. Naive Bayes, logistic regression and SVM are benchmarked against fine-tuned bert-base-multilingual-cased and RoBERTa, and the winner goes to Hugging Face as ONNX.",
        },
        {
          name: "In the browser",
          text: "Transformers.js runs in a dedicated Web Worker, behind one shared pipeline and a React hook. The quantised model is downloaded and cached once, the softmax over its logits gives the five probabilities, and Recharts and shadcn/ui draw them. The page never waits on the model.",
        },
        {
          name: "Only for web addresses",
          text: "Next.js API routes check the link against the Google Safe Browsing API, then pull out and clean the article body with a Cheerio scraper that tries several selectors. The text then goes to the worker like any other.",
        },
        {
          name: "Data and accounts",
          text: "Prisma over Neon serverless PostgreSQL keeps the dataset and the feedback. NextAuth v5, with Google or a password and roles, decides who may curate the dataset.",
        },
      ],
    },
    decisions: [
      {
        title: "More data before a bigger model",
        text: "Trained on FakeRom alone, BERT scored 92.86% on FakeRom's own test data but only 65.21% on the new articles. Adding the journalist-checked articles did more than any change of model.",
      },
      {
        title: "BERT over the classic models",
        text: "BERT reads each word in the context of the sentence around it, which matters when the difference between misinformation and propaganda is a matter of nuance. On the improved dataset it beat Naive Bayes, logistic regression, SVM and RoBERTa.",
      },
      {
        title: "Balance the classes, don't drop them",
        text: "Instead of cutting the real news down to the size of the smallest class, the smaller classes were augmented with synonyms and then oversampled, so no article was thrown away.",
      },
      {
        title: "No GPU server",
        text: "The model runs on the reader's own device, in a Web Worker. There is no inference server to pay for, and the page stays responsive while the model reads.",
      },
    ],
    outcome:
      "Live at ai-fake-news-ro.vercel.app. On the improved dataset, tested on articles from both sets, BERT reached 96.53% accuracy, ahead of SVM (94.65%), RoBERTa (94.43%), logistic regression (90.88%) and Naive Bayes (82.92%). It was trained mainly on Romanian articles, so other languages may score lower.",
  },
];

export const caseStudies: WorkItem[] = [
  {
    slug: "mapbox-migration",
    kind: "case-study",
    name: "Mapbox migration",
    platforms: "Web",
    summary:
      "Frontend developer on an enterprise waste management SaaS: a logistics and route optimisation platform used by municipal fleets.",
    stack: ["Mapbox GL", "React", "TypeScript"],
    problem: [
      "Municipal fleets plan their waste collection routes on a map, and the platform drew that map with Google Maps.",
      "Planners needed precise areas for industrial waste, and a way to create and edit complex collection routes without fighting the map.",
    ],
    built: [
      {
        title: "From Google Maps to Mapbox GL",
        text: "Led the platform migration to Mapbox GL, which significantly improved rendering performance and made dynamic, data-driven visualisations possible.",
      },
      {
        title: "Geospatial drawing tools",
        text: "Integrated advanced geo-drawing controls, so areas for industrial waste management can be mapped precisely.",
      },
      {
        title: "Route creation and editing",
        text: "Built a highly interactive system for creating and editing complex waste collection routes right on the map.",
      },
    ],
    outcome:
      "A faster map after the move to Mapbox GL, visualisations driven by the fleet's own data, and route tools planners use directly on the map.",
  },
  {
    slug: "fintech-platform",
    kind: "case-study",
    name: "Fintech lending platform",
    platforms: "Web",
    summary:
      "Core contributor to the loan management system of a major UK fintech lender, which processes high-volume financial transactions.",
    stack: [
      "React",
      "TypeScript",
      "Micro-frontends",
      "GraphQL",
      "REST",
      "Optimizely",
    ],
    problem: [
      "A loan management suite built as a complex micro-frontends ecosystem, where every module has to ship without waiting on the others.",
      "Partners send their own customers to landing pages, so those pages carry thousands of daily users, and every slow screen or confusing step costs loan applications.",
    ],
    built: [
      {
        title: "Micro-frontend modules",
        text: "Managed and scaled critical modules of the ecosystem, enabling independent deployments and a shorter time to market for the loan management suite.",
      },
      {
        title: "Partner landing pages",
        text: "High-performance partner-facing pages for thousands of daily active users, loading in under 2 seconds and fully responsive on every screen size.",
      },
      {
        title: "A/B tested funnels",
        text: "Designed and ran A/B tests with Optimizely on the conversion funnels.",
      },
      {
        title: "Lighter React",
        text: "Refactored legacy React components and reduced bundle sizes, so the pages load faster for mobile users.",
      },
      {
        title: "API schemas with the backend",
        text: "Defined the REST and GraphQL schemas together with backend engineers, for efficient data fetching and robust error handling on financial data.",
      },
    ],
    outcome:
      "A measurable increase in successful loan applications and user retention from the tested funnels, faster pages on mobile, and modules that deploy on their own.",
  },
  {
    slug: "research-platform",
    kind: "case-study",
    name: "Research collaboration platform",
    platforms: "Web",
    summary:
      "A global collaboration hub where scientists work together to speed up research on complex global challenges.",
    stack: ["GatsbyJS", "GraphQL", "React", "Headless CMS"],
    problem: [
      "Scientists working on complex global challenges needed one place to find each other and work together.",
      "The content had to be easy to publish, quick to load, accessible to everyone and comfortable on a phone.",
    ],
    built: [
      {
        title: "Collaboration portal",
        text: "Built the global hub where scientists meet and collaborate, to speed up research on complex global challenges.",
      },
      {
        title: "Headless CMS with Gatsby",
        text: "Architected a high-performance headless CMS setup with GatsbyJS and GraphQL, putting accessibility, usability and mobile-first responsiveness first.",
      },
    ],
  },
];

export const work = [...products, ...caseStudies];

export const findWork = (slug: string) =>
  work.find((item) => item.slug === slug);
