import { CaseStudies } from "@/components/site/home/case-studies";
import { Products } from "@/components/site/home/products";
import { PageHeader } from "@/components/site/page-header";
import { Breadcrumbs, fixedPageMetadata } from "@/lib/seo";

export const metadata = fixedPageMetadata("/work");

export default function WorkPage() {
  return (
    <>
      <Breadcrumbs trail={[["Work", "/work"]]} />
      <PageHeader
        title="Work"
        model="rocket"
        intro="Products I built and run myself, then client work with the names taken out. Each one has the reasoning, not just the screenshots."
      />
      <div className="work-page">
        <Products />
        <CaseStudies />
      </div>
    </>
  );
}
