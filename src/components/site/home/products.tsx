import { products } from "@/content/work";
import { Channel, Row } from "../channel";
import { demos } from "../demos";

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
          text={product.summary}
          tags={product.stack}
          link={{
            href: `/work/${product.slug}`,
            label: "Read the build story",
          }}
          demo={demos[product.slug]}
        />
      ))}
    </Channel>
  );
}
