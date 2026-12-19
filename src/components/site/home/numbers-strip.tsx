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
    <div className="border-b border-line bg-surface">
      <dl className="wrap grid grid-cols-2 md:grid-cols-4">
        {numbers.map(([name, value]) => (
          <div
            key={name}
            className="border-line py-3 even:border-l even:pl-3.5 max-md:nth-[n+3]:border-t md:border-l md:py-[18px] md:pl-5 md:first:border-l-0 md:first:pl-0 md:even:pl-5"
          >
            <dt className="label text-muted">{name}</dt>
            <dd className="text-xl leading-[1.1] font-semibold tracking-[-0.02em] md:text-[28px]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
