import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Architecture } from "@/components/site/architecture";
import { Arrow } from "@/components/site/arrow";
import { demos } from "@/components/site/demos";
import { PageHeader, Section } from "@/components/site/page-header";
import { WorkArt } from "@/components/site/spot-art";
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

  const itemIndex = work.findIndex((entry) => entry.slug === item.slug);
  const nextItem = work[(itemIndex + 1) % work.length];
  const isProduct = item.kind === "product";
  const path = `/work/${item.slug}`;
  const meta = isProduct
    ? [item.platforms, item.role ?? "Indie product"]
    : ["Client work, name kept private"];

  return (
    <article
      className="work-detail"
      style={{ "--project": item.color ?? "var(--sea)" } as CSSProperties}
    >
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
        art={<WorkArt slug={item.slug} size={120} className="max-lg:size-18" />}
        title={item.name}
        intro={item.summary}
      >
        <ul className="meta dotted mt-6 text-muted">
          {isProduct && (
            <li className="pl-[3px] text-ink">
              <i className="dot mr-2" />
              Live
            </li>
          )}
          {meta.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
        {item.url && (
          <a
            href={item.url}
            data-product={item.slug}
            className="btn btn-primary mt-7"
          >
            Open {item.name}
            <Arrow />
          </a>
        )}
      </PageHeader>

      <div>
        <div className="wrap grid-12 pt-9 pb-[calc(var(--hills)+36px)] md:pt-14 md:pb-[calc(var(--hills)+44px)]">
          <div className="col-span-9 col-start-4">
            <div className="max-w-[680px]">{demos[item.slug]}</div>
            {item.highlights && (
              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 md:grid-cols-4">
                {item.highlights.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="meta text-muted">{label}</dt>
                    <dd className="mt-0.5 text-base leading-snug font-semibold">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>

      {!item.problem && (
        <Section title="Case study" horizon="low">
          <p className="meta">Copy pending clearance</p>
          <p className="mt-3 max-w-[60ch] text-lg text-body md:text-xl">
            The problem, what I built and how it turned out go online once the
            text is cleared for publication.
          </p>
        </Section>
      )}

      {item.problem && (
        <Section title="The problem" horizon="low">
          <div className="max-w-[60ch] space-y-4 text-lg text-body md:text-xl">
            {item.problem.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </Section>
      )}

      {item.built && (
        <Section title="What I built" horizon="wide">
          <ul className="grid gap-x-6 gap-y-6 md:grid-cols-2">
            {item.built.map((entry) =>
              typeof entry === "string" ? (
                <li key={entry} className="border-t border-line pt-3 text-body">
                  {entry}
                </li>
              ) : (
                <li key={entry.title} className="border-t border-line pt-4">
                  <h3 className="text-lg font-medium tracking-[-0.01em]">
                    {entry.title}
                  </h3>
                  <p className="mt-1.5 text-body">{entry.text}</p>
                </li>
              )
            )}
          </ul>
        </Section>
      )}

      {item.architecture && (
        <Section title="Architecture" horizon="steep">
          <Architecture slug={item.slug} architecture={item.architecture} />
        </Section>
      )}

      {item.decisions && (
        <Section title="Decisions and trade-offs" horizon="low">
          <dl className="grid gap-x-6 gap-y-8 md:grid-cols-2">
            {item.decisions.map(({ title, text }) => (
              <div key={title}>
                <dt className="font-display text-lg font-medium tracking-[-0.01em]">
                  {title}
                </dt>
                <dd className="mt-2 text-body">{text}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {item.outcome && (
        <Section title="Outcome" horizon="wide">
          <p className="max-w-[60ch] text-lg text-body md:text-xl">
            {item.outcome}
          </p>
        </Section>
      )}

      {item.stack.length > 0 && (
        <Section title="Stack" horizon="steep">
          <p className="max-w-[60ch] text-lg text-body md:text-xl">
            {item.stack.join(" · ")}
          </p>
        </Section>
      )}

      <nav
        aria-label="More projects"
        className="border-t border-line bg-page pb-(--hills)"
      >
        <div className="wrap flex flex-wrap items-center justify-between gap-4 py-8 md:py-10">
          <Link href="/work" prefetch={false} className="text-link">
            ← All work
          </Link>
          {nextItem && (
            <Link
              href={`/work/${nextItem.slug}`}
              prefetch={false}
              className="text-link"
            >
              Next project: {nextItem.name}
              <Arrow />
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
