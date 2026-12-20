"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { MapDemo } from "./map";
import { cards, PlanFlipDemo } from "./planflip";
import { PlatformDemo } from "./platform";
import { useShowcase } from "./showcase";
import { WealthDashDemo, type Currency } from "./wealthdash";

// The demos with their state. The markup is in the demo files, so the server
// can draw the same thing.

type Play = Parameters<typeof useShowcase>[0];

export function LiveWealthDash() {
  const [currency, setCurrency] = useState<Currency>("EUR");
  const [phase, setPhase] = useState<"still" | "empty" | "filling">("still");
  const play = useCallback<Play>((after) => {
    setPhase("empty");
    after(80, () => setPhase("filling"));
    after(1700, () => setCurrency("RON"));
    after(3300, () => setCurrency("EUR"));
  }, []);
  const settle = useCallback(() => setPhase("still"), []);
  const { root, live } = useShowcase(play, settle);

  return (
    <div ref={root}>
      <WealthDashDemo
        currency={currency}
        phase={phase}
        live={live}
        onSwitch={setCurrency}
      />
    </div>
  );
}

const SHOWN_CARD = 5;

export function LivePlanFlip() {
  const [picked, setPicked] = useState<number | null>(null);
  const [focused, setFocused] = useState(0);
  const [dealing, setDealing] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  const play = useCallback<Play>((after) => {
    setDealing(true);
    after(1200, () => {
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
        picked={picked}
        focused={focused}
        dealing={dealing}
        live={live}
        deckRef={deck}
        onKeyDown={moveFocus}
        onPick={(card) => {
          setPicked(card);
          setFocused(cards.indexOf(card));
        }}
        onReset={() => {
          setPicked(null);
          buttons()?.[focused].focus();
        }}
      />
    </div>
  );
}

/** Draws the route while the map moves up the screen, then shortens it. */
export function LiveMap() {
  const [optimised, setOptimised] = useState(false);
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
          optimised={optimised}
          drawing={drawing}
          live={live}
          onToggle={() => setOptimised(!optimised)}
        />
      </div>
    </div>
  );
}

const nothing = () => {};

export function LivePlatform() {
  const [attempts, setAttempts] = useState(0);
  const inject = useCallback(() => setAttempts((count) => count + 1), []);
  const play = useCallback<Play>((after) => after(350, inject), [inject]);
  const { root, live } = useShowcase(play, nothing);

  return (
    <div ref={root}>
      <PlatformDemo attempts={attempts} live={live} onInject={inject} />
    </div>
  );
}
