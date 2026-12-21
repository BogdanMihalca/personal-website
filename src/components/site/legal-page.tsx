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

const models = {
  "/legal/tos": "terms",
  "/legal/privacy": "lock",
  "/legal/cookies": "cookie",
  "/legal/data-deletion": "bin",
} as const;

export function LegalPage({ path, updated, children }: LegalPageProps) {
  const { title } = pages[path];
  return (
    <>
      <Breadcrumbs trail={[[title, path]]} />
      <PageHeader small title={title} model={models[path]}>
        <p className="meta mt-5 text-muted">Last updated: {updated}</p>
      </PageHeader>
      <div className="wrap grid-12 py-9 md:py-14">
        <div className="note-body col-span-9">{children}</div>
      </div>
    </>
  );
}
