import type { CSSProperties } from "react";
import { products } from "@/content/work";
import { Channel, WorkCopy } from "../channel";
import { demos } from "../demos";

/** Each demo sits under its copy; PlanFlip has three panes, so it gets more room. */
const layouts = [
  {
    copy: "col-span-9 lg:max-w-[600px]",
    demo: "col-span-9 lg:mt-7 lg:max-w-[680px]",
  },
  {
    copy: "col-span-9 lg:max-w-[600px]",
    demo: "col-span-9 lg:mt-7 lg:max-w-[800px]",
  },
];

/** On the home page only the first few show; /work has them all */
export function Products({ limit }: { limit?: number }) {
  return (
    <Channel id="projects" tone="products" channel="CH-01">
      <span id="work" aria-hidden className="sr-only" />
      <div className="grid-12">
        <header
          data-reveal
          className="col-span-3 max-lg:mb-10 lg:sticky lg:top-24 lg:self-start"
        >
          <h2
            id="projects-title"
            className="text-[44px] leading-[0.98] font-semibold tracking-[-0.03em] md:text-[60px] lg:text-[50px]"
          >
            <span className="rise">Things I built and run</span>
          </h2>
          <p className="mt-5 max-w-[24ch] text-body max-lg:hidden">
            Live products. The panels are small copies you can use.
          </p>
        </header>

        <div className="work-list col-span-9">
          {products.slice(0, limit).map((product, i) => {
            const layout = layouts[Math.min(i, layouts.length - 1)];
            return (
              <article
                key={product.slug}
                data-reveal
                className="lg:grid lg:grid-cols-9 lg:gap-x-6"
              >
                <div className={layout.copy}>
                  <WorkCopy
                    slug={product.slug}
                    live
                    meta={[product.platforms, product.role ?? "Indie product"]}
                    title={product.name}
                    text={product.summary}
                    aside={product.aside}
                    tags={product.stack}
                    link={{
                      href: `/work/${product.slug}`,
                      label: "Read the build story",
                    }}
                  />
                </div>
                <div
                  className={`glow tilt-in max-lg:mt-6 ${layout.demo}`}
                  style={{ "--glow": product.color } as CSSProperties}
                >
                  {demos[product.slug]}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </Channel>
  );
}
