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
    // Placeholder pages stay out of search until the real text arrives
    ...(item.kind === "case-study" &&
      !item.problem && { robots: { index: false } }),
  };
}

const placeholder =
  "Placeholder. This part is written once the text is cleared for publication.";

const Placeholder = () => (
  <p className="max-w-[60ch] text-muted">{placeholder}</p>
);

export default async function WorkItemPage({ params }: WorkPageProps) {
  const item = findWork((await params).slug);
  if (!item) notFound();

  const isProduct = item.kind === "product";
  const path = `/work/${item.slug}`;
  const meta = isProduct
    ? [item.platforms, "Indie product"]
    : ["Client confidential", "Placeholder copy"];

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

      <div className="border-b border-line">
        <div className="wrap grid-12 py-9 md:py-14">
          <div className="col-span-9 col-start-4">{demos[item.slug]}</div>
        </div>
      </div>

      <Section title="The problem">
        {item.problem ? (
          <div className="max-w-[60ch] space-y-4 text-lg text-body md:text-xl">
            {item.problem.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        ) : (
          <Placeholder />
        )}
      </Section>

      <Section title="What I built">
        {item.built ? (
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
        ) : (
          <Placeholder />
        )}
      </Section>

      <Section title="Architecture">
        {item.architecture ? (
          <ArchitectureDiagram {...item.architecture} />
        ) : (
          <Placeholder />
        )}
      </Section>

      <Section title="Decisions and trade-offs">
        {item.decisions ? (
          <dl className="grid gap-x-6 gap-y-8 md:grid-cols-2">
            {item.decisions.map(({ title, text }) => (
              <div key={title} className="border-t border-line pt-4">
                <dt className="text-lg font-semibold tracking-[-0.01em]">
                  {title}
                </dt>
                <dd className="mt-2 text-body">{text}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <Placeholder />
        )}
      </Section>

      <Section title="Outcome">
        {item.outcome ? (
          <p className="max-w-[60ch] text-lg text-body md:text-xl">
            {item.outcome}
          </p>
        ) : (
          <Placeholder />
        )}
      </Section>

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
