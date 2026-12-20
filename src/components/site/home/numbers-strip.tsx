import type { ReactNode } from "react";
import { person } from "@/site.config";
import { products } from "@/content/work";
import { Dots } from "../dots";
import { Horizon } from "../horizon";

export function NumbersStrip({ notesWritten }: { notesWritten: number }) {
  const numbers: [string, ReactNode][] = [
    ["Shipping since", person.shippingSince],
    ["Products live", products.length],
    ["Notes written", notesWritten],
    ["Languages", <Dots key="languages" items={person.languages} />],
  ];

  return (
    <div data-tone="products">
      <Horizon shape="low" />
      <div className="wrap relative">
        <i className="thread" aria-hidden />
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 pt-5 md:grid-cols-4 md:pt-8">
          {numbers.map(([name, value]) => (
            <div key={name}>
              <dt className="meta text-muted">{name}</dt>
              <dd
                data-count={typeof value === "number" ? "" : undefined}
                className="mt-0.5 font-display text-2xl leading-[1.1] font-semibold tracking-[-0.015em] tabular-nums md:text-[32px]"
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
