"use client";

import { PageHeader } from "@/components/site/page-header";
import { person } from "@/site.config";

/** Shown when a page cannot be built, for example while the database is down. */
export default function ErrorPage() {
  return (
    <PageHeader
      label="500 · Interference"
      title="Interference"
      intro="Something on my side broke, and this page didn't load. Try again in a minute."
    >
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn btn-primary"
        >
          Try again
        </button>
        <a href={`mailto:${person.email}`} className="btn">
          Tell me about it
        </a>
      </div>
    </PageHeader>
  );
}
