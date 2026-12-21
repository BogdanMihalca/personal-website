import Link from "next/link";
import { caseStudies, work, type WorkItem } from "@/content/work";
import { Arrow } from "../arrow";
import { Channel, WorkCopy } from "../channel";
import { demos } from "../demos";

interface CaseStudiesProps {
  /** On the home page only the first few show; /work has them all */
  limit?: number;
  /** What the home page leaves out, named under the button to /work */
  hidden?: WorkItem[];
}

export function CaseStudies({ limit, hidden }: CaseStudiesProps) {
  return (
    <Channel id="case-studies" tone="cases" channel="CH-02" horizon="wide">
      <div className="grid-12">
        <header
          data-reveal
          className="col-span-3 max-lg:mb-10 lg:sticky lg:top-24 lg:self-start"
        >
          <h2
            id="case-studies-title"
            className="text-[44px] leading-[0.98] font-semibold tracking-[-0.03em] md:text-[60px] lg:text-[50px]"
          >
            <span className="rise">Built with other teams</span>
          </h2>
          <p className="mt-5 max-w-[24ch] text-body max-lg:max-w-none">
            Client work. The names stay private, the work doesn&apos;t.
          </p>
        </header>

        <div className="work-list col-span-9">
          {caseStudies.slice(0, limit).map((study) => (
            <article
              key={study.slug}
              data-reveal
              className="lg:grid lg:grid-cols-9 lg:gap-x-6"
            >
              <div className="col-span-9 lg:max-w-[600px]">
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
              <div className="tilt-in col-span-9 max-lg:mt-6 lg:mt-7 lg:max-w-[760px]">
                {demos[study.slug]}
              </div>
            </article>
          ))}
          {hidden && hidden.length > 0 && (
            <div data-reveal className="border-t border-line pt-8">
              <Link href="/work" className="btn btn-primary">
                See all {work.length} projects
                <Arrow />
              </Link>
              <p className="mt-4 max-w-[60ch] text-body">
                Also there:{" "}
                {new Intl.ListFormat("en").format(
                  hidden.map(({ name }) => name)
                )}
                .
              </p>
            </div>
          )}
        </div>
      </div>
    </Channel>
  );
}
