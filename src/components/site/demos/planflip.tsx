import type { CSSProperties, KeyboardEvent, RefObject } from "react";

// Condensed 3-pane poker room with the round/oval felt table & seated voters, adaptive to Light and Dark themes
export const cards = [1, 2, 3, 5, 8, 13];

export type BotPersona = "pragmatic" | "torvalds" | "advocate";

interface SeatVote {
  id: string;
  label: string;
  initials: string;
  tone: string;
  kind: "human" | "mcp";
  points: number;
  seat: "top-left" | "top-right" | "right" | "bottom-left";
}

export interface SprintTicket {
  id: string;
  key: string;
  title: string;
  consensus: number;
  seats: SeatVote[];
  chat: { initials: string; text: string }[];
  botNotes: Record<BotPersona, { match: string; high: string; low: string }>;
}

export const sprintTickets: SprintTicket[] = [
  {
    id: "pf-4912",
    key: "PF-4912",
    title: "Auth Cards",
    consensus: 5,
    seats: [
      {
        id: "elena",
        label: "Elena (QA)",
        initials: "EQ",
        tone: "bg-[#215944] text-[#e2f9ef]",
        kind: "human",
        points: 5,
        seat: "top-left",
      },
      {
        id: "marcus",
        label: "Marcus (Dev)",
        initials: "MD",
        tone: "bg-[#5a412d] text-[#ffead5]",
        kind: "human",
        points: 13,
        seat: "top-right",
      },
      {
        id: "claude",
        label: "Claude · MCP",
        initials: "AI",
        tone: "bg-[#195340] text-[#a7f3d0]",
        kind: "mcp",
        points: 5,
        seat: "right",
      },
      {
        id: "kai",
        label: "Kai (Dev)",
        initials: "KD",
        tone: "bg-[#29485c] text-[#e0f1fd]",
        kind: "human",
        points: 8,
        seat: "bottom-left",
      },
    ],
    chat: [
      {
        initials: "AD",
        text: "Frontend UI only?",
      },
      {
        initials: "MD",
        text: "Refresh race bit us last sprint. 13 SP.",
      },
    ],
    botNotes: {
      pragmatic: {
        match:
          "Consensus on 5 SP. Split Marcus's 13♠ refresh retries into PF-4915.",
        high:
          "You and Marcus flagged high auth scope. Split retries before locking.",
        low:
          "Wide spread vs Marcus's 13♠. Settle whether retries belong here first.",
      },
      torvalds: {
        match:
          "Marcus's 13♠ isn't paranoia. Carve auth state out and ship UI at 5 SP.",
        high:
          "Two high cards mean this ticket does two jobs. Split token rotation.",
        low:
          "Calling OAuth and refresh 1 to 3 SP ships Friday bugs. Clarify scope.",
      },
      advocate: {
        match:
          "Ask Marcus which refresh race broke Sprint 40 before writing 5 SP.",
        high:
          "Half the table sees hidden blast radius. Timebox a spike or split.",
        low:
          "QA and Dev both budget error states that your low card skips.",
      },
    },
  },
  {
    id: "pf-4913",
    key: "PF-4913",
    title: "Google OAuth",
    consensus: 5,
    seats: [
      {
        id: "elena",
        label: "Elena (QA)",
        initials: "EQ",
        tone: "bg-[#215944] text-[#e2f9ef]",
        kind: "human",
        points: 5,
        seat: "top-left",
      },
      {
        id: "marcus",
        label: "Marcus (Dev)",
        initials: "MD",
        tone: "bg-[#5a412d] text-[#ffead5]",
        kind: "human",
        points: 5,
        seat: "top-right",
      },
      {
        id: "claude",
        label: "Claude · MCP",
        initials: "AI",
        tone: "bg-[#195340] text-[#a7f3d0]",
        kind: "mcp",
        points: 5,
        seat: "right",
      },
      {
        id: "kai",
        label: "Kai (Dev)",
        initials: "KD",
        tone: "bg-[#29485c] text-[#e0f1fd]",
        kind: "human",
        points: 3,
        seat: "bottom-left",
      },
    ],
    chat: [
      {
        initials: "EQ",
        text: "Callback URI and test tenant ready.",
      },
      {
        initials: "AI",
        text: "MCP scan: 2 routes and PKCE. 5 SP.",
      },
    ],
    botNotes: {
      pragmatic: {
        match: "Strong consensus on 5 SP across QA, Dev and Claude MCP.",
        high: "Table sits at 5♠. PKCE helpers already exist in auth/oauth.",
        low: "Close to 5♠. Two extra points cover consent-screen QA.",
      },
      torvalds: {
        match: "Clean 5 SP consensus. Push to Jira and deal the next ticket.",
        high: "Don't pad standard OAuth PKCE to 8 or 13 SP. 5 SP covers it.",
        low: "1 or 2 SP skips revoked-token callback tests. Lock 5 SP.",
      },
      advocate: {
        match: "Aligned at 5 SP. Check Workspace domain-restriction errors.",
        high: "Sole high outlier: name the blocker or converge on 5 SP.",
        low: "Confirm staging callback secrets are provisioned first.",
      },
    },
  },
  {
    id: "pf-4914",
    key: "PF-4914",
    title: "Layout Grid",
    consensus: 3,
    seats: [
      {
        id: "elena",
        label: "Elena (QA)",
        initials: "EQ",
        tone: "bg-[#215944] text-[#e2f9ef]",
        kind: "human",
        points: 3,
        seat: "top-left",
      },
      {
        id: "marcus",
        label: "Marcus (Dev)",
        initials: "MD",
        tone: "bg-[#5a412d] text-[#ffead5]",
        kind: "human",
        points: 3,
        seat: "top-right",
      },
      {
        id: "claude",
        label: "Claude · MCP",
        initials: "AI",
        tone: "bg-[#195340] text-[#a7f3d0]",
        kind: "mcp",
        points: 3,
        seat: "right",
      },
      {
        id: "kai",
        label: "Kai (Dev)",
        initials: "KD",
        tone: "bg-[#29485c] text-[#e0f1fd]",
        kind: "human",
        points: 3,
        seat: "bottom-left",
      },
    ],
    chat: [
      {
        initials: "KD",
        text: "CSS grid and mobile drawer. 3 SP.",
      },
      {
        initials: "EQ",
        text: "Safari viewport check and done.",
      },
    ],
    botNotes: {
      pragmatic: {
        match: "Unanimous 3 SP sweep. Ready for 1-click Jira sync.",
        high: "Everyone else voted 3♠; zero backend changes touched.",
        low: "Near the 3♠ sweep; extra point covers mobile Safari QA.",
      },
      torvalds: {
        match: "Unanimous 3 SP. Sync it and keep moving.",
        high: "It's a CSS grid ticket, not a rewrite. 3 SP.",
        low: "3 SP includes responsive QA; don't shave it to 1.",
      },
      advocate: {
        match: "Unanimous 3 SP. Check tablet landscape overflow first.",
        high: "Confirm no WebSocket state changes are bundled here.",
        low: "Make sure keyboard card-focus order is tested too.",
      },
    },
  },
];

const nextPersona: Record<BotPersona, BotPersona> = {
  pragmatic: "torvalds",
  torvalds: "advocate",
  advocate: "pragmatic",
};

const personaTitle: Record<BotPersona, string> = {
  pragmatic: "Bot",
  torvalds: "Torvalds",
  advocate: "Advocate",
};

function synthesize(ticket: SprintTicket, picked: number, persona: BotPersona) {
  const notes = ticket.botNotes[persona];
  if (picked === ticket.consensus) return notes.match;
  if (picked > ticket.consensus) return notes.high;
  return notes.low;
}

// Theme-adaptive tokens: warm forest-ivory in Light Mode, deep pine-obsidian in Dark Mode
const themeTokens = {
  "--pfc-canvas": "light-dark(#f3f7f5, #0b1612)",
  "--pfc-rail": "light-dark(#eaf1ed, #0f1e18)",
  "--pfc-card": "light-dark(#ffffff, #13261f)",
  "--pfc-active": "light-dark(#e3f2eb, #163327)",
  "--pfc-bot": "light-dark(#e8f4ee, #122c22)",
  "--pfc-line": "light-dark(#d2e0d9, #1f3a2f)",
  "--pfc-brand": "light-dark(#157555, #1b8562)",
  "--pfc-brand-on": "#ffffff",
  "--pfc-brand-ink": "light-dark(#136b4e, #6ee7b7)",
  "--pfc-ink": "light-dark(#12261e, #e6f2ec)",
  "--pfc-muted": "light-dark(#566f64, #8ab09f)",
  "--pfc-rim": "light-dark(#6d4f34, #4f3924)",
  "--pfc-felt-shadow":
    "light-dark(0 10px 24px -6px rgba(18,52,38,0.22), 0 12px 28px -6px rgba(0,0,0,0.5))",
} as CSSProperties;

// Positioned cleanly on the outer rim so seats never collide with the center felt text
const seatPosition: Record<SeatVote["seat"], string> = {
  "top-left": "left-[18%] -top-3 -translate-x-1/2 -translate-y-1/2",
  "top-right": "left-[74%] -top-3 -translate-x-1/2 -translate-y-1/2",
  right: "-right-2 top-[50%] translate-x-1/3 -translate-y-1/2",
  "bottom-left": "left-[18%] -bottom-3 -translate-x-1/2 translate-y-1/2",
};

export interface PlanFlipDemoProps {
  ticketIndex?: number;
  picked?: number | null;
  persona?: BotPersona;
  syncedTickets?: Record<string, number>;
  /** Which card the arrow keys are on */
  focused?: number;
  /** The cards fly in from the deck */
  dealing?: boolean;
  /** "off" keeps screen readers quiet while the demo plays by itself */
  live?: "off" | "polite";
  deckRef?: RefObject<HTMLDivElement | null>;
  onKeyDown?: (event: KeyboardEvent) => void;
  onSelectTicket?: (index: number) => void;
  onPick?: (card: number) => void;
  onSelectPersona?: (persona: BotPersona) => void;
  onSyncJira?: (ticketKey: string, points: number) => void;
  onReset?: () => void;
}

function VoteCard({
  points,
  revealed,
  outlier,
  delay,
  ticketId,
  picked,
}: {
  points: number;
  revealed: boolean;
  outlier: boolean;
  delay: number;
  ticketId: string;
  picked: number | null;
}) {
  return (
    <span
      className={`inline-flex h-6 min-w-[20px] items-center justify-center rounded border px-1 text-[10px] leading-none font-bold tabular-nums shadow-xs ${
        revealed
          ? outlier
            ? "border-[#e59a54] bg-[#fff4e6] text-[#8f4408]"
            : "border-[#7ddcb0] bg-[#ffffff] text-[#0d3b2a]"
          : "border-[#3c8468] bg-[#143d2d] text-[#c2f5de]"
      }`}
    >
      {revealed ? (
        <span
          key={`${ticketId}-${picked}`}
          className="vote-flip"
          style={{ animationDelay: `${delay}ms` }}
        >
          {points}
          <span aria-hidden className="text-[8px]">
            ♠
          </span>
        </span>
      ) : (
        <>
          <span aria-hidden>♠</span>
          <span className="sr-only">hidden vote</span>
        </>
      )}
    </span>
  );
}

export function PlanFlipDemo({
  ticketIndex = 0,
  picked = null,
  persona = "pragmatic",
  syncedTickets = {},
  focused = 3,
  dealing = false,
  live = "off",
  deckRef,
  onKeyDown,
  onSelectTicket,
  onPick,
  onSelectPersona,
  onSyncJira,
  onReset,
}: PlanFlipDemoProps) {
  const ticket = sprintTickets[ticketIndex] ?? sprintTickets[0];
  const revealed = picked !== null;
  const syncedPoints = syncedTickets[ticket.key];
  const recommended = ticket.consensus;
  const nextTicketIndex = (ticketIndex + 1) % sprintTickets.length;

  const isOutlier = (points: number) =>
    revealed && Math.abs(points - ticket.consensus) >= 5;

  return (
    <figure
      aria-label="PlanFlip planning poker table with seated team voting"
      style={themeTokens}
      className="@container overflow-hidden rounded-2xl border border-[var(--pfc-line)] bg-[var(--pfc-canvas)] text-[var(--pfc-ink)] shadow-[0_8px_28px_-12px_rgba(16,40,32,0.16)]"
    >
      <div className="grid @[550px]:grid-cols-[124px_minmax(0,1fr)_164px]">
        {/* Left pane: Ticket Lineup */}
        <div className="border-b border-[var(--pfc-line)] bg-[var(--pfc-rail)] p-2.5 @[550px]:border-r @[550px]:border-b-0">
          <p className="num text-[9px] tracking-[0.08em] text-[var(--pfc-muted)] uppercase">
            <span aria-hidden>♠ </span>Lineup
          </p>
          <div
            role="group"
            aria-label="Jira ticket lineup"
            className="mt-2 flex gap-1.5 overflow-x-auto @[550px]:flex-col"
          >
            {sprintTickets.map((item, idx) => {
              const active = idx === ticketIndex;
              const doneSp = syncedTickets[item.key];
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={onSelectTicket && (() => onSelectTicket(idx))}
                  className="min-w-[106px] shrink-0 cursor-pointer rounded-xl border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-2 py-1.5 text-left transition-colors hover:border-[var(--pfc-brand)] aria-pressed:border-[var(--pfc-brand)] aria-pressed:bg-[var(--pfc-active)] @[550px]:min-w-0"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="num inline-flex items-center gap-1 text-[9px] font-semibold text-[var(--pfc-brand-ink)]">
                      {item.key}
                    </span>
                    {doneSp !== undefined ? (
                      <span className="rounded bg-[var(--pfc-brand)] px-1 text-[9px] font-semibold text-[var(--pfc-brand-on)] tabular-nums">
                        ✓{doneSp}
                      </span>
                    ) : (
                      active && (
                        <i
                          aria-hidden
                          className="inline-block size-1.5 rounded-full bg-[var(--pfc-brand)]"
                        />
                      )
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] font-medium">
                    {item.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center pane: Status bar + Round/Oval Felt Poker Table + Card Hand */}
        <div className="flex flex-col justify-between px-3 py-2.5">
          {/* Top bar holds connection pill + Jira sync action so the felt center stays uncluttered */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-2 py-0.5 font-medium text-[var(--pfc-muted)]">
              <i
                aria-hidden
                className="inline-block size-1.5 shrink-0 rounded-full bg-[#22c55e]"
              />
              Sprint #42
            </span>

            {revealed ? (
              <div className="flex items-center gap-1">
                {syncedPoints !== undefined ? (
                  <button
                    type="button"
                    onClick={
                      onSelectTicket && (() => onSelectTicket(nextTicketIndex))
                    }
                    className="cursor-pointer rounded-full bg-[var(--pfc-brand)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--pfc-brand-on)]"
                  >
                    ✓ Jira · Next →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={
                      onSyncJira && (() => onSyncJira(ticket.key, recommended))
                    }
                    className="cursor-pointer rounded-full bg-[var(--pfc-brand)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--pfc-brand-on)] transition-opacity hover:opacity-90"
                  >
                    Sync {recommended} SP to Jira
                  </button>
                )}
                <button
                  type="button"
                  onClick={onReset}
                  aria-label="Flip again"
                  className="cursor-pointer rounded-full border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-1.5 py-0.5 text-[10px] text-[var(--pfc-muted)] hover:border-[var(--pfc-brand)] hover:text-[var(--pfc-ink)]"
                >
                  ↺
                </button>
              </div>
            ) : (
              <span className="num rounded-full border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-2 py-0.5 text-[9px] font-semibold text-[var(--pfc-brand-ink)]">
                {ticket.key}
              </span>
            )}
          </div>

          {/* Round / Stadium Poker Table with 5 players cleanly seated on the outer rim */}
          <div className="relative mx-auto my-8 h-[116px] w-[78%] max-w-[248px]">
            <div
              className="absolute inset-0 rounded-full border-[3px] border-[var(--pfc-rim)]"
              style={{
                boxShadow:
                  "var(--pfc-felt-shadow), inset 0 0 18px rgba(0,0,0,0.24)",
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), radial-gradient(ellipse at center, #2f8563 0%, #206247 74%, #174b36 100%)",
                backgroundSize: "8px 8px, 100% 100%",
              }}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-2 rounded-full border border-[rgb(255_255_255/0.2)]"
              />

              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <p className="text-[8px] font-semibold tracking-[0.16em] text-[#d2f4e4] uppercase">
                  ♠ PlanFlip ♠
                </p>
                <p className="mt-0.5 text-[11.5px] font-semibold text-[#ffffff]">
                  {revealed
                    ? `Consensus · ${recommended} SP`
                    : "Voting in Progress..."}
                </p>
              </div>
            </div>

            {/* 4 teammates + Claude MCP seated on the rim */}
            {ticket.seats.map((seat, i) => {
              const topSeat =
                seat.seat === "top-left" || seat.seat === "top-right";
              return (
                <div
                  key={seat.id}
                  className={`absolute z-10 flex flex-col items-center ${seatPosition[seat.seat]}`}
                >
                  {topSeat && (
                    <span className="mb-0.5 rounded-md border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-1.5 py-0.2 text-[9px] leading-tight font-medium whitespace-nowrap shadow-2xs">
                      {seat.label}
                    </span>
                  )}
                  <div className="flex items-center gap-0.5">
                    <span
                      aria-hidden
                      className={`inline-flex size-[22px] items-center justify-center rounded-full border border-[rgb(255_255_255/0.45)] text-[8.5px] font-bold shadow-xs ${seat.tone}`}
                    >
                      {seat.initials}
                    </span>
                    <VoteCard
                      points={seat.points}
                      revealed={revealed}
                      outlier={isOutlier(seat.points)}
                      delay={i * 75}
                      ticketId={ticket.id}
                      picked={picked}
                    />
                  </div>
                  {!topSeat && (
                    <span className="mt-0.5 rounded-md border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-1.5 py-0.2 text-[9px] leading-tight font-medium whitespace-nowrap shadow-2xs">
                      {seat.label}
                    </span>
                  )}
                </div>
              );
            })}

            {/* Bottom seat: You */}
            <div className="absolute -bottom-3 left-[60%] z-10 flex -translate-x-1/2 translate-y-1/2 flex-col items-center">
              <div className="flex items-center gap-0.5">
                <span
                  aria-hidden
                  className="inline-flex size-[22px] items-center justify-center rounded-full border border-[#86efac] bg-[#165941] text-[8.5px] font-bold text-[#ffffff] shadow-xs"
                >
                  Y
                </span>
                <VoteCard
                  points={picked ?? 0}
                  revealed={revealed}
                  outlier={picked !== null && isOutlier(picked)}
                  delay={300}
                  ticketId={ticket.id}
                  picked={picked}
                />
              </div>
              <span className="mt-0.5 rounded-md border border-[var(--pfc-brand)] bg-[var(--pfc-card)] px-1.5 py-0.2 text-[9px] leading-tight font-semibold whitespace-nowrap text-[var(--pfc-brand-ink)] shadow-2xs">
                You
              </span>
            </div>
          </div>

          {/* Slim Fibonacci card hand */}
          <div
            ref={deckRef}
            role="group"
            aria-label="Pick your story-point card"
            onKeyDown={onKeyDown}
            className="flex items-center justify-center gap-1.5"
          >
            {cards.map((card, i) => (
              <button
                key={card}
                type="button"
                tabIndex={i === focused ? 0 : -1}
                aria-pressed={card === picked}
                onClick={onPick && (() => onPick(card))}
                style={
                  {
                    "--from-deck": `${(2.5 - i) * 60}%`,
                    animationDelay: `${i * 55}ms`,
                  } as CSSProperties
                }
                className={`${dealing ? "deal-in" : ""} flex h-8 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--pfc-line)] bg-[var(--pfc-card)] text-xs font-bold tabular-nums shadow-2xs transition-transform duration-150 hover:-translate-y-0.5 hover:border-[var(--pfc-brand)] aria-pressed:-translate-y-1 aria-pressed:border-[var(--pfc-brand)] aria-pressed:bg-[var(--pfc-brand)] aria-pressed:text-[var(--pfc-brand-on)] motion-reduce:transition-none`}
              >
                {card}
              </button>
            ))}
          </div>
        </div>

        {/* Right pane: Room Chat + EstimatorBot */}
        <div className="flex flex-col justify-between border-t border-[var(--pfc-line)] bg-[var(--pfc-rail)] p-2.5 @[550px]:border-t-0 @[550px]:border-l">
          <div>
            <div className="flex items-center justify-between gap-1">
              <p className="num text-[9px] tracking-[0.08em] text-[var(--pfc-muted)] uppercase">
                <span aria-hidden>♠ </span>Room Chat
              </p>
              <i
                aria-hidden
                className="inline-block size-1.5 rounded-full bg-[#22c55e]"
              />
            </div>

            <ul
              aria-label="Room chat"
              className="mt-2 space-y-1.5 text-[11px] leading-snug"
            >
              {ticket.chat.map((msg) => (
                <li
                  key={`${ticket.id}-${msg.initials}`}
                  className="flex items-start gap-1.5"
                >
                  <span
                    aria-hidden
                    className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-[var(--pfc-line)] bg-[var(--pfc-card)] text-[8px] font-bold text-[var(--pfc-muted)]"
                  >
                    {msg.initials}
                  </span>
                  <p className="rounded-lg border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-2 py-1 text-[10.5px]">
                    {msg.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-2 rounded-xl border border-[var(--pfc-line)] bg-[var(--pfc-bot)] p-2">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-semibold text-[var(--pfc-brand-ink)]">
                ♦ EstimatorBot
              </span>
              <button
                type="button"
                onClick={
                  onSelectPersona &&
                  (() => onSelectPersona(nextPersona[persona]))
                }
                className="cursor-pointer rounded-md border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-1.5 py-0.2 text-[9px] font-medium text-[var(--pfc-muted)] hover:border-[var(--pfc-brand)] hover:text-[var(--pfc-ink)]"
              >
                {personaTitle[persona]} ↻
              </button>
            </div>
            <p
              role="status"
              aria-live={live}
              className="mt-1 min-h-[3.1em] text-[10.5px] leading-snug"
            >
              {revealed ? (
                <span
                  key={`${ticket.id}-${picked}-${persona}`}
                  className="late [animation-delay:260ms]"
                >
                  {synthesize(ticket, picked, persona)}
                </span>
              ) : (
                <span className="text-[var(--pfc-muted)]">
                  Pick a card to flip all 5 seats around the table.
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </figure>
  );
}
