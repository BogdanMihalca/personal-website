"use client";

import { useState, type ReactNode } from "react";
import { MessageForm } from "../message-form";

/** What a message is about, and the hint each one puts in the empty field */
const intents = [
  [
    "B2B / Contract",
    "The product, the team, the timeline, and where it hurts right now.",
  ],
  [
    "Product Engineering Role",
    "The role, the team, and what the first three months look like.",
  ],
  [
    "WealthDash / PlanFlip",
    "A bug, an idea, or something you wish one of the apps did.",
  ],
  ["Just saying hi", "Say hi. Coffee tips from your city are welcome too."],
] as const;

/** The form on the night desk: pick a reason, and the message field follows. */
export function DeskForm({ sentMessage }: { sentMessage: ReactNode }) {
  const [intent, setIntent] = useState(0);

  return (
    <MessageForm
      className="desk-form"
      submitLabel="Send transmission"
      messageLabel="Message"
      placeholder={intents[intent][1]}
      sentMessage={sentMessage}
      before={
        <fieldset>
          <legend className="label mb-3 text-muted">
            What it&apos;s about
          </legend>
          <div className="flex flex-wrap gap-2">
            {intents.map(([name], i) => (
              <label key={name} className="intent">
                <input
                  type="radio"
                  name="intent"
                  value={name}
                  checked={intent === i}
                  onChange={() => setIntent(i)}
                  className="sr-only"
                />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
      }
    />
  );
}
