"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { MapDemo } from "./map";
import { cards, PlanFlipDemo } from "./planflip";
import { PlatformDemo } from "./platform";
import { WealthDashDemo, type Currency } from "./wealthdash";

// The demos with their state. The markup is in the demo files, so the server
// can draw the same thing.

export function LiveWealthDash() {
  const [currency, setCurrency] = useState<Currency>("EUR");
  return <WealthDashDemo currency={currency} onSwitch={setCurrency} />;
}

export function LivePlanFlip() {
  const [picked, setPicked] = useState<number | null>(null);
  const [focused, setFocused] = useState(0);
  const deck = useRef<HTMLDivElement>(null);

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
    <PlanFlipDemo
      picked={picked}
      focused={focused}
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
  );
}

export function LiveMap() {
  const [optimised, setOptimised] = useState(false);
  return (
    <MapDemo optimised={optimised} onToggle={() => setOptimised(!optimised)} />
  );
}

export function LivePlatform() {
  const [attempts, setAttempts] = useState(0);
  return (
    <PlatformDemo
      attempts={attempts}
      onInject={() => setAttempts(attempts + 1)}
    />
  );
}
