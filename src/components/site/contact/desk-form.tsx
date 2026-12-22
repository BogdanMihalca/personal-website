"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { track } from "@/lib/track";
import { MessageForm, type FormStatus } from "../message-form";
import { useSignal } from "./desk";
import { topics } from "./topics";

interface DeskFormProps {
  sentMessage: ReactNode;
  /** Lands on the empty message field once it is sent */
  stamp: ReactNode;
}

/** Pick a reason, and the hint, the subject and the dish follow. */
export function DeskForm({ sentMessage, stamp }: DeskFormProps) {
  const { topic, setTopic, setStatus } = useSignal();
  const chosen = useRef(topic);
  useEffect(() => {
    chosen.current = topic;
  }, [topic]);
  // Which topic and what came of it, never the message
  const onStatus = useCallback(
    (status: FormStatus) => {
      setStatus(status);
      if (status === "sent")
        track("generate_lead", { topic: topics[chosen.current].id });
      else if (status !== "idle" && status !== "sending")
        track("contact_error", { reason: status });
    },
    [setStatus]
  );

  return (
    <MessageForm
      className="desk-form"
      submitLabel="Send transmission"
      sendingLabel="Transmitting…"
      messageLabel="Message"
      placeholder={topics[topic].hint}
      subject={topics[topic].subject}
      guide="2–3 sentences is plenty."
      privacy="Only used to reply. No newsletter, no sharing."
      sentMessage={sentMessage}
      stamp={stamp}
      onStatus={onStatus}
      before={
        <fieldset>
          <legend className="meta mb-3 text-muted">
            What it&apos;s about
          </legend>
          <div className="flex flex-wrap gap-x-2 gap-y-3">
            {topics.map(({ id, value }, i) => (
              <label key={id} className="intent" data-topic={id}>
                <input
                  type="radio"
                  name="intent"
                  value={value}
                  checked={topic === i}
                  onChange={() => setTopic(i)}
                  className="sr-only"
                />
                {value}
              </label>
            ))}
          </div>
        </fieldset>
      }
    />
  );
}
