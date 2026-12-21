import type { ReactNode } from "react";
import { minProductsShown, person } from "@/site.config";
import { products } from "@/content/work";
import { Horizon } from "../horizon";
import { Languages } from "./languages";

export function NumbersStrip({ notesWritten }: { notesWritten: number }) {
  const showProductsCount = products.length >= minProductsShown;
  const numbers: [string, ReactNode][] = [
    ["Shipping since", person.shippingSince],
    ...(showProductsCount
      ? ([["Products live", products.length]] as [string, ReactNode][])
      : []),
    ["Notes written", notesWritten],
    ["Languages", null],
  ];

  return (
    <div data-tone="products">
      <Horizon shape="low" />
      <div className="wrap relative">
        <i className="thread" aria-hidden />
        <dl
          className={`grid grid-cols-2 gap-x-4 gap-y-5 pt-5 md:pt-8 ${
            showProductsCount ? "md:grid-cols-4" : "md:grid-cols-3"
          }`}
        >
          {numbers.map(([name, value], index) => {
            const spanMobileRow =
              !showProductsCount && index === numbers.length - 1;
            return (
              <div
                key={name}
                className={spanMobileRow ? "max-md:col-span-2" : undefined}
              >
                {name === "Languages" ? (
                  <Languages />
                ) : (
                  <>
                    <dt className="meta text-muted">{name}</dt>
                    <dd
                      data-count={typeof value === "number" ? "" : undefined}
                      className="mt-0.5 font-display text-2xl leading-[1.1] font-semibold tracking-[-0.015em] tabular-nums md:text-[32px]"
                    >
                      {value}
                    </dd>
                  </>
                )}
              </div>
            );
          })}
        </dl>
      </div>
    </div>
  );
}
