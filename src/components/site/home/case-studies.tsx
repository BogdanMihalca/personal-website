import { caseStudies } from "@/content/work";
import { Channel, WorkCopy } from "../channel";
import { demos } from "../demos";

export function CaseStudies() {
  return (
    <Channel id="case-studies" tone="cases">
      <header data-reveal className="mb-12 lg:mb-20">
        <p className="label text-muted">CH-02 · Case studies</p>
        <h2
          id="case-studies-title"
          className="mt-2 max-w-[16em] text-[34px] leading-[1.02] font-semibold tracking-[-0.035em] md:text-[56px] lg:mt-4 lg:text-[68px]"
        >
          <span className="rise">Production work, names withheld</span>
        </h2>
      </header>

      <div className="space-y-16 lg:space-y-28">
        {caseStudies.map((study, i) => {
          const mirrored = i % 2 === 1;
          return (
            <article
              key={study.slug}
              data-reveal
              className="grid-12 items-center"
            >
              <div
                className={`col-span-4 row-start-1 ${mirrored ? "col-start-9" : ""}`}
              >
                <WorkCopy
                  meta={["Client confidential", "Copy pending clearance"]}
                  title={study.name}
                  link={{
                    href: `/work/${study.slug}`,
                    label: "See the case study",
                  }}
                />
              </div>
              <div
                className={`col-span-7 row-start-1 max-lg:mt-6 ${mirrored ? "col-start-1" : "col-start-6"}`}
              >
                {demos[study.slug]}
              </div>
            </article>
          );
        })}
      </div>
    </Channel>
  );
}
