import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArchitectureDiagram } from "@/components/site/architecture-diagram";
import { Arrow } from "@/components/site/arrow";
import { demos } from "@/components/site/demos";
import { PageHeader, Section } from "@/components/site/page-header";
import { findWork, work } from "@/content/work";
import { Breadcrumbs, JsonLd, pageMetadata, personRef } from "@/lib/seo";
import { siteUrl } from "@/site.config";

interface WorkPageProps {
  params: Promise<{ slug: string }>;
}

export const generateStaticParams = () => work.map(({ slug }) => ({ slug }));

export async function generateMetadata({
  params,
}: WorkPageProps): Promise<Metadata> {
  const item = findWork((await params).slug);
  if (!item) return {};
  return {
    ...pageMetadata({
      path: `/work/${item.slug}`,
      title: item.name,
      description: item.summary,
    }),
    // Pages without their write-up stay out of search
    ...(item.kind === "case-study" &&
      !item.problem && { robots: { index: false } }),
  };
}

export default async function WorkItemPage({ params }: WorkPageProps) {
  const item = findWork((await params).slug);
  if (!item) notFound();

  const isProduct = item.kind === "product";
  const path = `/work/${item.slug}`;
  const meta = isProduct
    ? [item.platforms, "Indie product"]
    : ["Client confidential", "Copy pending clearance"];

  return (
    <article>
      <Breadcrumbs
        trail={[
          ["Work", "/work"],
          [item.name, path],
        ]}
      />
      <JsonLd
        data={{
          "@type": "CreativeWork",
          name: item.name,
          description: item.summary,
          url: siteUrl + path,
          ...(item.url && { sameAs: item.url }),
          ...(item.stack.length && { keywords: item.stack }),
          creator: personRef,
        }}
      />
      <PageHeader
        label={isProduct ? "CH-01 · Product" : "CH-02 · Case study"}
        title={item.name}
        intro={item.summary}
      >
        <ul className="label mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-muted">
          {isProduct && (
            <li className="inline-flex items-center gap-2 pl-[3px] text-ink">
              <i className="dot" />
              Live
            </li>
          )}
          {meta.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
        {item.url && (
          <a href={item.url} className="btn btn-primary mt-7">
            Open {item.name}
            <Arrow />
          </a>
        )}
      </PageHeader>

      <div>
        <div className="wrap grid-12 py-9 md:py-14">
          <div className="col-span-9 col-start-4">{demos[item.slug]}</div>
        </div>
      </div>

      {!item.problem && (
        <Section title="Case study">
          <p className="label">Copy pending clearance</p>
          <p className="mt-3 max-w-[60ch] text-lg text-body md:text-xl">
            The problem, what I built and how it turned out go online once the
            text is cleared for publication.
          </p>
        </Section>
      )}

      {item.problem && (
        <Section title="The problem">
          <div className="max-w-[60ch] space-y-4 text-lg text-body md:text-xl">
            {item.problem.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </Section>
      )}

      {item.built && (
        <Section title="What I built">
          <ul className="max-w-[68ch]">
            {item.built.map((text) => (
              <li
                key={text}
                className="border-t border-line py-3 text-body first:border-t-0 first:pt-0"
              >
                {text}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {item.architecture && (
        <Section title="Architecture">
          <ArchitectureDiagram {...item.architecture} />
        </Section>
      )}

      {item.decisions && (
        <Section title="Decisions and trade-offs">
          <dl className="grid gap-x-6 gap-y-8 md:grid-cols-2">
            {item.decisions.map(({ title, text }) => (
              <div key={title}>
                <dt className="text-lg font-semibold tracking-[-0.01em]">
                  {title}
                </dt>
                <dd className="mt-2 text-body">{text}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {item.outcome && (
        <Section title="Outcome">
          <p className="max-w-[60ch] text-lg text-body md:text-xl">
            {item.outcome}
          </p>
        </Section>
      )}

      {item.stack.length > 0 && (
        <Section title="Stack">
          <p className="max-w-[60ch] text-lg text-body md:text-xl">
            {item.stack.join(", ")}
          </p>
        </Section>
      )}
    </article>
  );
}
