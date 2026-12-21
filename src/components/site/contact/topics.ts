/** What a message is about. The values are sent with it, so they stay as they are. */
export const topics = [
  {
    id: "b2b",
    value: "B2B / Contract",
    frequency: "B2B/Contract",
    subject: "Contract work",
    hint: "The product, the team, the timeline, and where it hurts right now.",
  },
  {
    id: "role",
    value: "Product Engineering Role",
    frequency: "Role",
    subject: "A product engineering role",
    hint: "The role, the team, and what the first three months look like.",
  },
  {
    id: "apps",
    value: "WealthDash / PlanFlip",
    frequency: "WealthDash/PlanFlip",
    subject: "WealthDash / PlanFlip",
    hint: "A bug, an idea, or something you wish one of the apps did.",
  },
  {
    id: "hi",
    value: "Just saying hi",
    frequency: "Open",
    subject: "Hi",
    hint: "Say hi. Coffee tips from your city are welcome too.",
  },
] as const;
