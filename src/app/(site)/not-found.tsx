import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/site/arrow";
import { IssPosition } from "@/components/site/iss-position";
import { PageHeader } from "@/components/site/page-header";
import { StationArt } from "@/components/site/spot-art";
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
      art={
        <span className="lost">
          {/* Where it has been: once around, then off the route */}
          <svg viewBox="0 0 200 130" aria-hidden>
            <path
              d="M4 118C40 122 78 108 84 78S58 34 46 56s20 44 58 26 40-34 62-46"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeDasharray="5 7"
              strokeLinecap="round"
            />
          </svg>
          <span className="lost-plane">
            <StationArt name="plane" size={120} className="max-lg:size-20" />
          </span>
        </span>
      }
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
