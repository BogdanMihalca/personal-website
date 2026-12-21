import { caseStudies } from "@/content/work";
import { Channel, WorkCopy } from "../channel";
import { demos } from "../demos";

export function CaseStudies() {
  return (
    <Channel id="case-studies" tone="cases" channel="CH-02" horizon="wide">
      <header data-reveal className="mb-12 lg:mb-16">
        <h2
          id="case-studies-title"
          className="max-w-[12em] text-[36px] leading-none font-semibold tracking-[-0.03em] md:text-[60px] lg:ml-auto lg:text-right lg:text-[76px]"
        >
          <span className="rise">Built with other teams</span>
        </h2>
        <p className="mt-4 text-lg text-body lg:text-right">
          Client work. The names stay private, the work doesn&apos;t.
        </p>
      </header>

      <div className="work-list">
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
                  slug={study.slug}
                  meta={["Client work"]}
                  text={study.problem ? study.summary : undefined}
                  tags={study.stack.length ? study.stack : undefined}
                  status={study.problem ? undefined : "Copy pending clearance"}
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
