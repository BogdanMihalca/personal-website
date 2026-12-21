import { Box, Chips, Steps, Wire, Zone } from "./parts";

const VOTES = [
  { who: "Ana", points: 5 },
  { who: "Dev", points: 5 },
  { who: "Ioana", points: 8 },
  { who: "Bot", points: 13 },
];

/** A table of players, one server with two lanes, and what sits behind it */
export function PlanFlipArchitecture() {
  return (
    <div className="arch-flow">
      <p className="arch-banner">
        Monorepo · planflip-ui · planflip-api · shared event and domain types
      </p>

      <div className="grid gap-3 md:grid-cols-[1.6fr_1fr]">
        <Box
          title="Poker room"
          tech="React 19 · Vite 8 · Zustand · Framer Motion · dnd-kit"
          tone="--pf"
        >
          <div className="arch-table" aria-hidden>
            {VOTES.map(({ who, points }) => (
              <span key={who} className="arch-seat">
                <span
                  className="arch-card"
                  data-odd={points === 13 || undefined}
                >
                  <i />
                  <b>{points}</b>
                </span>
                {who}
              </span>
            ))}
          </div>
          <p className="arch-note">
            Every seat flips at the same moment, from one socket event
          </p>
        </Box>
        <Box title="Outside AI agents" tech="MCP over /mcp" tone="--gold">
          <div className="arch-agent" aria-hidden>
            <span className="num">claude › vote 8</span>
            <i />
          </div>
          <p className="arch-note">Read the queue, cast a vote</p>
        </Box>
      </div>

      <div className="grid md:grid-cols-2">
        <Wire
          flow="both"
          label="REST · one call at a time"
          speed={3.4}
          dots={1}
        />
        <Wire
          flow="both"
          label="Socket.io · the live room"
          speed={1.1}
          dots={3}
        />
      </div>

      <Box
        strong
        title="planflip-api"
        tech="Express 5 · Socket.io 4 · one port for HTTP and WebSockets"
        tone="--pf"
      >
        <div className="grid gap-3 md:grid-cols-2">
          <div className="arch-lane">
            <p className="arch-zone-name static">Stateless · REST</p>
            <Chips items={["Auth", "Dashboards", "Jira proxy", "Billing"]} />
          </div>
          <div className="arch-lane" data-live>
            <p className="arch-zone-name static">Stateful · the room</p>
            <Steps
              items={["Presence", "Voting round", "Flip", "Consensus", "XP"]}
              seconds={0.8}
            />
          </div>
        </div>
        <div className="arch-bot mt-3">
          <span className="font-semibold">EstimatorBot</span>
          <span className="arch-tech">in the server, on room events</span>
          <span className="arch-typing ml-auto" aria-hidden>
            <i />
            <i />
            <i />
          </span>
        </div>
      </Box>

      <Wire flow="both" label="Prisma 7 · OAuth · webhooks" />

      <div className="grid gap-3 md:grid-cols-4">
        <Box title="PostgreSQL" tech="Prisma 7" tone="--hill">
          <p className="arch-note">Rooms, rounds, teams, history</p>
        </Box>
        <Box title="Jira Cloud" tech="Atlassian OAuth 2.0 (3LO)" tone="--sea">
          <div className="arch-swap" aria-hidden>
            <span data-way="in">JQL → tickets</span>
            <span data-way="out">points → Jira</span>
          </div>
        </Box>
        <Box title="Paddle" tech="Signed webhooks" tone="--gold">
          <div className="flex items-center gap-2" aria-hidden>
            <span className="arch-clock">
              <i />
            </span>
            <span className="arch-note !mt-0">Reconciled every hour</span>
          </div>
        </Box>
        <Box title="Guests" tech="Short-lived JWT" tone="--roof">
          <div className="arch-timer" aria-hidden>
            <i />
          </div>
          <p className="arch-note">
            <span className="arch-timer-label">Anonymised after 48 h</span>
          </p>
        </Box>
      </div>

      <Zone name="Around it all">
        <Chips
          items={[
            "Double-submit CSRF",
            "Tiered rate limits",
            "Daily Atlassian GDPR job",
            "Pino logs",
            "PostHog",
            "Sentry",
          ]}
        />
      </Zone>
    </div>
  );
}
