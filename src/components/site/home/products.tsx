import type { CSSProperties } from "react";
import { products } from "@/content/work";
import { Channel, WorkCopy } from "../channel";
import { demos } from "../demos";

/** The first product gets the full width, the next ones sit beside their text. */
const layouts = [
  { copy: "col-span-9 lg:max-w-[620px]", demo: "col-span-9 lg:mt-9" },
  { copy: "col-span-3", demo: "col-span-6 lg:mt-16 lg:-mr-6" },
];

export function Products() {
  return (
    <Channel id="projects" tone="products">
      <span id="work" aria-hidden className="sr-only" />
      <div className="grid-12">
        <header
          data-reveal
          className="col-span-3 max-lg:mb-10 lg:sticky lg:top-24 lg:self-start"
        >
          <p className="label text-muted">CH-01 · Products</p>
          <h2
            id="projects-title"
            className="mt-2 text-[42px] leading-[0.98] font-semibold tracking-[-0.035em] md:text-[56px] lg:mt-4 lg:text-[46px]"
          >
            <span className="rise">Things I built and run</span>
          </h2>
          <p className="label mt-5 text-muted max-lg:hidden">
            {products.length} live
          </p>
        </header>

        <div className="col-span-9 space-y-20 lg:space-y-32">
          {products.map((product, i) => {
            const layout = layouts[Math.min(i, layouts.length - 1)];
            return (
              <article
                key={product.slug}
                data-reveal
                className="lg:grid lg:grid-cols-9 lg:gap-x-6"
              >
                <div className={layout.copy}>
                  <WorkCopy
                    live
                    meta={[product.platforms, "Indie product"]}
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
                  className={`glow max-lg:mt-6 ${layout.demo}`}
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
