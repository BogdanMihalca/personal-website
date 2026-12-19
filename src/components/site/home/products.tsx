import type { ReactNode } from "react";
import { Channel, Row } from "../channel";
import { PlanFlipPanel } from "../demos/planflip-panel";
import { WealthDashPanel } from "../demos/wealthdash-panel";

interface Product {
  slug: string;
  name: string;
  platforms: string;
  text: string;
  stack: string[];
  demo: ReactNode;
}

export const products: Product[] = [
  {
    slug: "wealthdash",
    name: "WealthDash",
    platforms: "Web · iOS",
    text: "Multi-currency personal finance and wealth tracking. Money lives in pockets, and every total stays honest when currencies move.",
    stack: ["Next.js", "Swift", "Postgres"],
    demo: <WealthDashPanel />,
  },
  {
    slug: "planflip",
    name: "PlanFlip",
    platforms: "Web",
    text: "Planning poker for agile teams, with an AI that explains why the estimates disagree instead of just averaging them.",
    stack: ["React", "WebSockets", "LLM"],
    demo: <PlanFlipPanel />,
  },
];

export function Products() {
  return (
    <Channel
      id="projects"
      code="CH-01"
      name="Products"
      title="Things I built and run"
      value={`${products.length} live`}
    >
      {products.map((product) => (
        <Row
          key={product.slug}
          live
          meta={[product.platforms, "Indie product"]}
          title={product.name}
          text={product.text}
          tags={product.stack}
          link={{
            href: `/work/${product.slug}`,
            label: "Read the build story",
          }}
          demo={product.demo}
        />
      ))}
    </Channel>
  );
}
