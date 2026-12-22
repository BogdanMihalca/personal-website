"use client";

import { useRef, type ReactNode } from "react";
import { useLazyComponent } from "../use-lazy-component";

const live = {
  wealthdash: () => import("./live").then((module) => module.LiveWealthDash),
  planflip: () => import("./live").then((module) => module.LivePlanFlip),
  map: () => import("./live").then((module) => module.LiveMap),
  platform: () => import("./live").then((module) => module.LivePlatform),
  research: () => import("./live").then((module) => module.LiveResearch),
  fakenews: () => import("./live").then((module) => module.LiveFakeNews),
};

interface DemoLoaderProps {
  name: keyof typeof live;
  /** The demo in its first state, drawn on the server */
  children: ReactNode;
}

export function DemoLoader({ name, children }: DemoLoaderProps) {
  const root = useRef<HTMLDivElement>(null);
  const Live = useLazyComponent(root, live[name]);
  return (
    <div ref={root} data-demo={Live ? "live" : undefined} data-demo-name={name}>
      {Live ? <Live /> : children}
    </div>
  );
}
