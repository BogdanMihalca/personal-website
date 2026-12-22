"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { FakeNewsDemo, type FakeNewsView, type TrainingData } from "./fakenews";
import { firstBins, MapDemo } from "./map";
import { cards, PlanFlipDemo, type BotPersona } from "./planflip";
import { PlatformDemo } from "./platform";
import { ResearchDemo, STAGES } from "./research";
import { useShowcase } from "./showcase";
import {
  parseQuickExpense,
  rates,
  WealthDashDemo,
  type Currency,
  type DemoTransaction,
  type WealthDashTab,
} from "./wealthdash";

// The demos with their state. The markup is in the demo files, so the server
// can draw the same thing.

type Play = Parameters<typeof useShowcase>[0];

export function LiveWealthDash() {
  const [currency, setCurrency] = useState<Currency>("EUR");
  const [tab, setTab] = useState<WealthDashTab>("overview");
  const [calmMode, setCalmMode] = useState(false);
  const [draft, setDraft] = useState("");
  const [addedTransactions, setAddedTransactions] = useState<DemoTransaction[]>(
    []
  );
  const [goalBoosts, setGoalBoosts] = useState({ emergency: 0, trip: 0 });
  const [phase, setPhase] = useState<"still" | "empty" | "filling">("still");
  const counter = useRef(0);

  const appendExpense = useCallback((raw: string, activeCurrency: Currency) => {
    const parsed = parseQuickExpense(raw, rates[activeCurrency]);
    if (!parsed) return;
    counter.current += 1;
    setAddedTransactions((prev) => [
      { id: `added-${counter.current}`, ...parsed },
      ...prev,
    ]);
    setDraft("");
    setTab("overview");
  }, []);

  const play = useCallback<Play>(
    (after) => {
      setPhase("empty");
      after(80, () => setPhase("filling"));
      after(1250, () => appendExpense("coffee 4.50", "EUR"));
      after(2450, () => setCurrency("USD"));
      after(3750, () => setCurrency("EUR"));
    },
    [appendExpense]
  );
  const settle = useCallback(() => setPhase("still"), []);
  const { root, live } = useShowcase(play, settle);

  return (
    <div ref={root}>
      <WealthDashDemo
        currency={currency}
        tab={tab}
        calmMode={calmMode}
        draft={draft}
        addedTransactions={addedTransactions}
        goalBoosts={goalBoosts}
        phase={phase}
        live={live}
        onSwitchCurrency={setCurrency}
        onSelectTab={setTab}
        onToggleCalm={() => setCalmMode((prev) => !prev)}
        onDraftChange={setDraft}
        onAddRawExpense={(raw) => appendExpense(raw, currency)}
        onBoostGoal={(goal, euros) =>
          setGoalBoosts((prev) => ({
            ...prev,
            [goal]: prev[goal] + euros,
          }))
        }
        onReset={() => {
          setAddedTransactions([]);
          setGoalBoosts({ emergency: 0, trip: 0 });
          setDraft("");
          setCalmMode(false);
          setCurrency("EUR");
          setTab("overview");
        }}
      />
    </div>
  );
}

const SHOWN_CARD = 5;

export function LivePlanFlip() {
  const [ticketIndex, setTicketIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [persona, setPersona] = useState<BotPersona>("pragmatic");
  const [syncedTickets, setSyncedTickets] = useState<Record<string, number>>(
    {}
  );
  const [focused, setFocused] = useState(cards.indexOf(SHOWN_CARD));
  const [dealing, setDealing] = useState(false);
  const deck = useRef<HTMLDivElement>(null);

  const play = useCallback<Play>((after) => {
    setDealing(true);
    after(1150, () => {
      setPicked(SHOWN_CARD);
      setFocused(cards.indexOf(SHOWN_CARD));
    });
  }, []);
  const settle = useCallback(() => setDealing(false), []);
  const { root, live } = useShowcase(play, settle);

  const buttons = () => deck.current?.querySelectorAll("button");

  function moveFocus(event: KeyboardEvent) {
    const next = {
      ArrowRight: focused + 1,
      ArrowDown: focused + 1,
      ArrowLeft: focused - 1,
      ArrowUp: focused - 1,
      Home: 0,
      End: cards.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = (next + cards.length) % cards.length;
    setFocused(index);
    buttons()?.[index].focus();
  }

  return (
    <div ref={root}>
      <PlanFlipDemo
        ticketIndex={ticketIndex}
        picked={picked}
        persona={persona}
        syncedTickets={syncedTickets}
        focused={focused}
        dealing={dealing}
        live={live}
        deckRef={deck}
        onKeyDown={moveFocus}
        onSelectTicket={(idx) => {
          setTicketIndex(idx);
          setPicked(null);
        }}
        onPick={(card) => {
          setPicked(card);
          setFocused(cards.indexOf(card));
        }}
        onSelectPersona={setPersona}
        onSyncJira={(key, points) =>
          setSyncedTickets((prev) => ({ ...prev, [key]: points }))
        }
        onReset={() => {
          setPicked(null);
          buttons()?.[focused].focus();
        }}
      />
    </div>
  );
}

/** Draws the route while the map moves up the screen, then shortens it. */
const MAX_BINS = 8;

export function LiveMap() {
  const [optimised, setOptimised] = useState(false);
  const [bins, setBins] = useState(firstBins);
  const [drawing, setDrawing] = useState(false);
  const stop = useRef(() => {});
  const frame = useRef<HTMLDivElement>(null);
  const play = useCallback<Play>((after) => {
    setDrawing(true);
    const map = frame.current!;
    const draw = () => {
      const { top, height } = map.getBoundingClientRect();
      const middle = (top + height / 2) / innerHeight;
      const share = Math.min(1, Math.max(0.12, (1 - middle) / 0.4));
      map.style.setProperty("--route", String(share));
      if (share < 1) return;
      stop.current();
      after(700, () => setOptimised(true));
    };
    stop.current = () => removeEventListener("scroll", draw);
    addEventListener("scroll", draw, { passive: true });
    draw();
  }, []);
  const settle = useCallback(() => {
    stop.current();
    setDrawing(false);
  }, []);
  useEffect(() => () => stop.current(), []);
  const { root, live } = useShowcase(play, settle);

  return (
    <div ref={root}>
      <div ref={frame}>
        <MapDemo
          bins={bins}
          optimised={optimised}
          drawing={drawing}
          live={live}
          onToggle={() => setOptimised(!optimised)}
          onReset={() => {
            setBins(firstBins);
            setOptimised(false);
          }}
          onPick={(corner) =>
            setBins((now) =>
              now.includes(corner)
                ? now.length > 2
                  ? now.filter((bin) => bin !== corner)
                  : now
                : now.length < MAX_BINS
                  ? [...now, corner]
                  : now
            )
          }
        />
      </div>
    </div>
  );
}

const nothing = () => {};

/** The entry travels one stage at a time; publishing again starts over */
export function LiveResearch() {
  const [stage, setStage] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const publish = useCallback(() => {
    timers.current.forEach(clearTimeout);
    setStage(1);
    timers.current = STAGES.slice(1).map((_, i) =>
      setTimeout(() => setStage(i + 2), (i + 1) * 550)
    );
  }, []);
  const settle = useCallback(() => {
    timers.current.forEach(clearTimeout);
  }, []);
  const play = useCallback<Play>((after) => after(400, publish), [publish]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const { root, live } = useShowcase(play, settle);

  return (
    <div ref={root}>
      <ResearchDemo
        stage={stage}
        live={live}
        onPublish={() => (stage >= STAGES.length ? setStage(0) : publish())}
      />
    </div>
  );
}

export function LivePlatform() {
  const [attempts, setAttempts] = useState(0);
  const inject = useCallback(() => setAttempts((count) => count + 1), []);
  const play = useCallback<Play>((after) => after(350, inject), [inject]);
  const { root, live } = useShowcase(play, nothing);

  return (
    <div ref={root}>
      <PlatformDemo
        attempts={attempts}
        live={live}
        onInject={inject}
        onReset={() => setAttempts(0)}
      />
    </div>
  );
}

/** Reads the saved paragraph, then shows how much the new articles helped */
export function LiveFakeNews() {
  const [view, setView] = useState<FakeNewsView>("detector");
  const [analysed, setAnalysed] = useState(true);
  const [data, setData] = useState<TrainingData>("improved");
  const [feedback, setFeedback] = useState<"yes" | "no" | null>(null);
  const analyse = useCallback(() => {
    setFeedback(null);
    setAnalysed(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setAnalysed(true)));
  }, []);
  const play = useCallback<Play>((after) => {
    setAnalysed(false);
    after(500, () => setAnalysed(true));
  }, []);
  const settle = useCallback(() => setAnalysed(true), []);
  const { root, live } = useShowcase(play, settle);

  return (
    <div ref={root}>
      <FakeNewsDemo
        view={view}
        analysed={analysed}
        data={data}
        feedback={feedback}
        live={live}
        onView={setView}
        onAnalyse={analyse}
        onData={setData}
        onFeedback={setFeedback}
      />
    </div>
  );
}
