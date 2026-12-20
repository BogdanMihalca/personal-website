import { person } from "@/site.config";
import { products } from "@/content/work";

export function NumbersStrip({ notesWritten }: { notesWritten: number }) {
  const numbers = [
    ["Shipping since", person.shippingSince],
    ["Products live", products.length],
    ["Notes written", notesWritten],
    ["Languages", person.languages.join(" · ")],
  ];

  return (
    <div className="bg-[var(--tone-scene)]">
      <div className="wrap relative">
        <i className="thread" aria-hidden />
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 pt-5 md:grid-cols-4 md:pt-8">
          {numbers.map(([name, value]) => (
            <div key={name}>
              <dt className="label text-muted">{name}</dt>
              <dd
                data-count={typeof value === "number" ? "" : undefined}
                className="mt-1 text-xl leading-[1.1] font-semibold tracking-[-0.02em] tabular-nums md:text-[28px]"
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
