import type { ReactNode } from "react";
import { pages } from "@/content/pages";
import { Breadcrumbs } from "@/lib/seo";
import "@/styles/note-body.css";
import { PageHeader } from "./page-header";

interface LegalPageProps {
  path:
    "/legal/tos" | "/legal/privacy" | "/legal/cookies" | "/legal/data-deletion";
  updated: string;
  children: ReactNode;
}

export function LegalPage({ path, updated, children }: LegalPageProps) {
  const { title } = pages[path];
  return (
    <>
      <Breadcrumbs trail={[[title, path]]} />
      <PageHeader small label="Legal" title={title}>
        <p className="label mt-5 text-muted">Last updated: {updated}</p>
      </PageHeader>
      <div className="wrap grid-12 py-9 md:py-14">
        <div className="note-body col-span-8 col-start-4">{children}</div>
      </div>
    </>
  );
}
