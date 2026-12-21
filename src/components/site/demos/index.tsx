import type { ReactNode } from "react";
import { FakeNewsDemo } from "./fakenews";
import { DemoLoader } from "./loader";
import { MapDemo } from "./map";
import { PlanFlipDemo } from "./planflip";
import { PlatformDemo } from "./platform";
import { ResearchDemo } from "./research";
import { WealthDashDemo } from "./wealthdash";

/**
 * The demo of each work item, by slug. The first state is part of the HTML; the
 * loader makes it work when the reader gets close.
 */
export const demos: Record<string, ReactNode> = {
  wealthdash: (
    <DemoLoader name="wealthdash">
      <WealthDashDemo />
    </DemoLoader>
  ),
  planflip: (
    <DemoLoader name="planflip">
      <PlanFlipDemo />
    </DemoLoader>
  ),
  "fake-news-detector": (
    <DemoLoader name="fakenews">
      <FakeNewsDemo />
    </DemoLoader>
  ),
  "mapbox-migration": (
    <DemoLoader name="map">
      <MapDemo />
    </DemoLoader>
  ),
  "fintech-platform": (
    <DemoLoader name="platform">
      <PlatformDemo />
    </DemoLoader>
  ),
  "research-platform": (
    <DemoLoader name="research">
      <ResearchDemo />
    </DemoLoader>
  ),
};
