import { Channel, Row } from "../channel";
import { MapPanel } from "../demos/map-panel";
import { PlatformPanel } from "../demos/platform-panel";

// Placeholder copy on purpose: the real text is published only once it is
// cleared. Do not add client names, roles, numbers or outcomes here.
const placeholder =
  "Placeholder. The problem, what I built and how it turned out go here once the text is cleared for publication.";

export function CaseStudies() {
  return (
    <Channel
      id="case-studies"
      code="CH-02"
      name="Case studies"
      title="Production work, names withheld"
      value="Client confidential"
    >
      <Row
        meta={["Client confidential", "Placeholder copy"]}
        title="Mapbox migration"
        text={placeholder}
        link={{ href: "/work/mapbox-migration", label: "Read the case study" }}
        demo={<MapPanel />}
      />
      <Row
        meta={["Client confidential", "Placeholder copy"]}
        title="Fintech platform"
        text={placeholder}
        link={{ href: "/work/fintech-platform", label: "Read the case study" }}
        demo={<PlatformPanel />}
      />
    </Channel>
  );
}
