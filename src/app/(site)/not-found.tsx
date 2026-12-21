import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/site/arrow";
import { IssPosition } from "@/components/site/iss-position";
import { LostDish } from "@/components/site/not-found/lost-dish";
import { PageHeader } from "@/components/site/page-header";
import { worldHref } from "@/worlds/core/address";
import { home } from "@/site.config";

export const metadata: Metadata = {
  title: "No signal on this channel",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <PageHeader
      title="No signal on this channel"
      intro="We lost contact with this page. It may have moved, or never left the ground."
      art={<LostDish />}
    >
      <p className="label mt-6 text-muted">
        <IssPosition />
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href="/" prefetch={false} className="btn btn-primary">
          Back to base
        </Link>
        <Link href="/blog" prefetch={false} className="btn">
          Read the notes
        </Link>
        {home.scene.pack && (
          <a
            href={worldHref(home.scene.pack)}
            className="text-link ml-2 text-[15px]"
          >
            Or wander {home.city} in 3D
            <Arrow />
          </a>
        )}
      </div>
    </PageHeader>
  );
}
