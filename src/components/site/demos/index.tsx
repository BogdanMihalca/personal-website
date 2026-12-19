import type { ReactNode } from "react";
import { MapPanel } from "./map-panel";
import { PlanFlipPanel } from "./planflip-panel";
import { PlatformPanel } from "./platform-panel";
import { WealthDashPanel } from "./wealthdash-panel";

/** The demo of each work item, by slug. */
export const demos: Record<string, ReactNode> = {
  wealthdash: <WealthDashPanel />,
  planflip: <PlanFlipPanel />,
  "mapbox-migration": <MapPanel />,
  "fintech-platform": <PlatformPanel />,
};
