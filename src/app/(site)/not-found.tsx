import type { Metadata } from "next";
import Link from "next/link";
import { IssPosition } from "@/components/site/iss-position";
import { PageHeader } from "@/components/site/page-header";

export const metadata: Metadata = {
  title: "Signal lost",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <PageHeader
      label="404 · Signal lost"
      title="Signal lost"
      intro="We lost contact with this page."
    >
      <p className="label mt-6 text-muted">
        <IssPosition />
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" prefetch={false} className="btn btn-primary">
          Back to base
        </Link>
        <Link href="/blog" prefetch={false} className="btn">
          Read the notes
        </Link>
      </div>
    </PageHeader>
  );
}
