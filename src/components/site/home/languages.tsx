"use client";

import { useEffect, useState } from "react";
import { person } from "@/site.config";
import { Dots } from "../dots";

const greetings: Record<string, string> = {
  EN: `Hello, I'm ${person.firstName}`,
  RO: `Bună, sunt ${person.firstName}`,
  ES: `Hola, soy ${person.firstName}`,
};

/** The languages, which say hello one after the other when pressed. */
export function Languages() {
  const [current, setCurrent] = useState<number>();
  const language =
    current === undefined ? undefined : person.languages[current];

  useEffect(() => {
    if (current === undefined) return;
    const timer = setTimeout(() => setCurrent(undefined), 6000);
    return () => clearTimeout(timer);
  }, [current]);

  return (
    <>
      <dt className="meta text-muted" aria-live="polite">
        <span
          key={language}
          lang={language?.toLowerCase()}
          className={language && "greeting"}
        >
          {language ? greetings[language] : "Languages"}
        </span>
      </dt>
      <dd className="mt-0.5 font-display text-2xl leading-[1.1] font-semibold tracking-[-0.015em] md:text-[32px]">
        <button
          type="button"
          title="Say hello"
          className="languages relative cursor-pointer text-left"
          onClick={() =>
            setCurrent(((current ?? -1) + 1) % person.languages.length)
          }
        >
          <Dots
            items={person.languages.map((name) => (
              <span key={name} data-on={name === language || undefined}>
                {name}
              </span>
            ))}
          />
        </button>
      </dd>
    </>
  );
}
