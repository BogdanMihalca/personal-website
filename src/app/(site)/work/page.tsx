import { CaseStudies } from "@/components/site/home/case-studies";
import { Products } from "@/components/site/home/products";
import { PageHeader } from "@/components/site/page-header";
import Link from "next/link";
import { Arrow } from "@/components/site/arrow";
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
        {/* Where the rocket of the header comes down, see clay/launch.ts */}
        <section className="landing" aria-labelledby="landing-title">
          <div className="wrap relative">
            <h2
              id="landing-title"
              className="max-w-[14em] text-[30px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[44px]"
            >
              Something of yours to launch?
            </h2>
            <p className="mt-4">
              <Link href="/contact" prefetch={false} className="text-link">
                Tell me about it
                <Arrow />
              </Link>
            </p>
            <div
              data-landing
              data-ready
              className="clay-model"
              aria-hidden="true"
            />
          </div>
        </section>
      </div>
    </>
  );
}
