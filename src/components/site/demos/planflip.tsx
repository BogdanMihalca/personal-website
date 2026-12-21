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
        text: "Only the screens?",
      },
      {
        initials: "MD",
        text: "Retries bit us last sprint. 13.",
      },
    ],
    botNotes: {
      pragmatic: {
        match: "Agreed on 5. Move Marcus's retry work to its own ticket.",
        high: "You and Marcus both see hidden work. Split it first.",
        low: "Far from Marcus's 13. Ask what he knows about retries.",
      },
      torvalds: {
        match: "The 13 is not paranoia. Carve that part out, ship 5.",
        high: "Two high cards: this ticket does two jobs. Split it.",
        low: "A low card here is how Friday bugs ship. Check scope.",
      },
      advocate: {
        match: "Ask Marcus what broke last sprint, then write 5.",
        high: "Half the table is worried. Look into it for a day first.",
        low: "QA and Dev count error states. Your card skips them.",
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
        text: "Test account is ready.",
      },
      {
        initials: "AI",
        text: "I read the code: 2 routes. 5.",
      },
    ],
    botNotes: {
      pragmatic: {
        match: "QA, Dev and Claude all say 5. Take it.",
        high: "The table sits at 5. The hard part already exists.",
        low: "Close. The extra points cover testing the login screen.",
      },
      torvalds: {
        match: "A clean 5. Send it to Jira, deal the next one.",
        high: "This is a standard login. Don't pad it, 5 is enough.",
        low: "That skips the tests for expired logins. Make it 5.",
      },
      advocate: {
        match: "All at 5. Check what a blocked company account sees.",
        high: "You are the only high card. Name the blocker, or join 5.",
        low: "Make sure the test environment is ready first.",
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
        text: "A grid and a phone menu. 3.",
      },
      {
        initials: "EQ",
        text: "Plus one Safari check. Done.",
      },
    ],
    botNotes: {
      pragmatic: {
        match: "Everyone says 3. One click and it is in Jira.",
        high: "Everyone else says 3. Nothing changes on the server.",
        low: "Nearly 3. The extra point covers phones.",
      },
      torvalds: {
        match: "Everyone says 3. Sync it and keep moving.",
        high: "It is a grid, not a rewrite. 3.",
        low: "3 includes testing on phones. Don't shave it.",
      },
      advocate: {
        match: "Everyone says 3. Look at a tablet once first.",
        high: "Is something else hiding in this ticket? Ask.",
        low: "Remember to test it with a keyboard too.",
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
  "--pfc-canvas": "light-dark(#f3f7f5, #0d1d1a)",
  "--pfc-rail": "light-dark(#eaf1ed, #10241f)",
  "--pfc-card": "light-dark(#ffffff, #152b25)",
  "--pfc-active": "light-dark(#e3f2eb, #163327)",
  "--pfc-bot": "light-dark(#e8f4ee, #122c22)",
  "--pfc-line": "light-dark(#d2e0d9, #24423a)",
  "--pfc-brand": "light-dark(#157555, #1b8562)",
  "--pfc-brand-on": "#ffffff",
  "--pfc-brand-ink": "light-dark(#136b4e, #6ee7b7)",
  "--pfc-ink": "light-dark(#12261e, #e6f2ec)",
  "--pfc-muted": "light-dark(#566f64, #8ab09f)",
  "--pfc-rim": "light-dark(#6d4f34, #2f5145)",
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
      className={`inline-flex h-7 min-w-6 items-center justify-center rounded border px-1 text-[12px] leading-none font-bold tabular-nums shadow-xs ${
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
          <span aria-hidden className="text-[11px]">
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
      className="@container demo-frame bg-[var(--pfc-canvas)] text-[var(--pfc-ink)]"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] @[660px]:grid-cols-[152px_minmax(0,1fr)_214px]">
        {/* Left pane: Ticket Lineup */}
        <div className="border-b border-[var(--pfc-line)] bg-[var(--pfc-rail)] p-3 @[660px]:border-r @[660px]:border-b-0">
          <p className="num text-[11px] tracking-[0.08em] text-[var(--pfc-muted)] uppercase">
            <span aria-hidden>♠ </span>Lineup
          </p>
          <div
            role="group"
            aria-label="Jira ticket lineup"
            className="mt-2 flex gap-1.5 overflow-x-auto @[660px]:flex-col"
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
                  className="min-w-[128px] shrink-0 cursor-pointer rounded-xl border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-2.5 py-2 text-left transition-colors hover:border-[var(--pfc-brand)] aria-pressed:border-[var(--pfc-brand)] aria-pressed:bg-[var(--pfc-active)] @[660px]:min-w-0"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="num inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--pfc-brand-ink)]">
                      {item.key}
                    </span>
                    {doneSp !== undefined ? (
                      <span className="rounded bg-[var(--pfc-brand)] px-1 text-[11px] font-semibold text-[var(--pfc-brand-on)] tabular-nums">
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
                  <p className="mt-0.5 truncate text-[13px] font-medium">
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
          <div className="flex min-h-6 flex-wrap items-center justify-between gap-1.5 text-[12px]">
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
                    className="min-h-7 cursor-pointer rounded-full bg-[var(--pfc-brand)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--pfc-brand-on)]"
                  >
                    ✓ Jira · Next →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={
                      onSyncJira && (() => onSyncJira(ticket.key, recommended))
                    }
                    className="min-h-7 cursor-pointer rounded-full bg-[var(--pfc-brand)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--pfc-brand-on)] transition-opacity hover:opacity-90"
                  >
                    Sync {recommended} SP to Jira
                  </button>
                )}
                <button
                  type="button"
                  onClick={onReset}
                  aria-label="Flip again"
                  className="min-h-6 min-w-6 cursor-pointer rounded-full border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-1.5 py-0.5 text-[12px] text-[var(--pfc-muted)] hover:border-[var(--pfc-brand)] hover:text-[var(--pfc-ink)]"
                >
                  ↺
                </button>
              </div>
            ) : (
              <span className="num rounded-full border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-2 py-0.5 text-[11px] font-semibold text-[var(--pfc-brand-ink)]">
                {ticket.key}
              </span>
            )}
          </div>

          {/* Round / Stadium Poker Table with 5 players cleanly seated on the outer rim */}
          <div className="relative mx-auto my-11 h-[148px] w-[78%] max-w-[330px]">
            <div
              className="absolute inset-0 rounded-full border-[3px] border-[var(--pfc-rim)]"
              style={{
                boxShadow:
                  "var(--pfc-felt-shadow), inset 0 0 18px rgba(0,0,0,0.24)",
                backgroundColor: "#206247",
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
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#d2f4e4] uppercase">
                  ♠ PlanFlip ♠
                </p>
                <p className="mt-0.5 text-[15px] font-semibold text-[#ffffff]">
                  {revealed ? `Consensus · ${recommended} SP` : "Voting…"}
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
                    <span className="mb-0.5 rounded-md border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-1.5 py-0.2 text-[11px] leading-tight font-medium whitespace-nowrap shadow-2xs">
                      {seat.label}
                    </span>
                  )}
                  <div className="flex items-center gap-0.5">
                    <span
                      aria-hidden
                      className={`inline-flex size-7 items-center justify-center rounded-full border border-[rgb(255_255_255/0.45)] text-[11px] font-bold shadow-xs ${seat.tone}`}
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
                    <span className="mt-0.5 rounded-md border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-1.5 py-0.2 text-[11px] leading-tight font-medium whitespace-nowrap shadow-2xs">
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
                  className="inline-flex size-7 items-center justify-center rounded-full border border-[#86efac] bg-[#165941] text-[11px] font-bold text-[#ffffff] shadow-xs"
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
              <span className="mt-0.5 rounded-md border border-[var(--pfc-brand)] bg-[var(--pfc-card)] px-1.5 py-0.2 text-[11px] leading-tight font-semibold whitespace-nowrap text-[var(--pfc-brand-ink)] shadow-2xs">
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
                data-sound="card"
                tabIndex={i === focused ? 0 : -1}
                aria-pressed={card === picked}
                onClick={onPick && (() => onPick(card))}
                style={
                  {
                    "--from-deck": `${(2.5 - i) * 60}%`,
                    animationDelay: `${i * 55}ms`,
                  } as CSSProperties
                }
                className={`${dealing ? "deal-in" : ""} flex h-11 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--pfc-line)] bg-[var(--pfc-card)] text-[15px] font-bold tabular-nums shadow-2xs transition-transform duration-150 hover:-translate-y-0.5 hover:border-[var(--pfc-brand)] aria-pressed:-translate-y-1 aria-pressed:border-[var(--pfc-brand)] aria-pressed:bg-[var(--pfc-brand)] aria-pressed:text-[var(--pfc-brand-on)] motion-reduce:transition-none`}
              >
                {card}
              </button>
            ))}
          </div>
        </div>

        {/* Right pane: Room Chat + EstimatorBot */}
        <div className="flex flex-col justify-between border-t border-[var(--pfc-line)] bg-[var(--pfc-rail)] p-3 @[660px]:border-t-0 @[660px]:border-l">
          <div>
            <div className="flex items-center justify-between gap-1">
              <p className="num text-[11px] tracking-[0.08em] text-[var(--pfc-muted)] uppercase">
                <span aria-hidden>♠ </span>Room Chat
              </p>
              <i
                aria-hidden
                className="inline-block size-1.5 rounded-full bg-[#22c55e]"
              />
            </div>

            <ul
              aria-label="Room chat"
              className="mt-2 space-y-1.5 text-[13px] leading-snug"
            >
              {ticket.chat.map((msg) => (
                <li
                  key={`${ticket.id}-${msg.initials}`}
                  className="flex items-start gap-1.5"
                >
                  <span
                    aria-hidden
                    className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-[var(--pfc-line)] bg-[var(--pfc-card)] text-[11px] font-bold text-[var(--pfc-muted)]"
                  >
                    {msg.initials}
                  </span>
                  <p className="rounded-lg border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-2 py-1 text-[13px]">
                    {msg.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-2 rounded-xl border border-[var(--pfc-line)] bg-[var(--pfc-bot)] p-2">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[12px] font-semibold text-[var(--pfc-brand-ink)]">
                ♦ EstimatorBot
              </span>
              <button
                type="button"
                onClick={
                  onSelectPersona &&
                  (() => onSelectPersona(nextPersona[persona]))
                }
                className="min-h-7 cursor-pointer rounded-md border border-[var(--pfc-line)] bg-[var(--pfc-card)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--pfc-muted)] hover:border-[var(--pfc-brand)] hover:text-[var(--pfc-ink)]"
              >
                {personaTitle[persona]} ↻
              </button>
            </div>
            <p
              role="status"
              aria-live={live}
              className="mt-1 min-h-[4lh] text-[13px] leading-snug"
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
      <figcaption className="demo-strip">
        <p className="label text-muted">Simulated · the team, the votes and the Jira sync</p>
      </figcaption>
    </figure>
  );
}
