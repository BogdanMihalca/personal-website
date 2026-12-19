import { caseStudies } from "@/content/work";
import { Channel, Row } from "../channel";
import { demos } from "../demos";

export function CaseStudies() {
  return (
    <Channel
      id="case-studies"
      code="CH-02"
      name="Case studies"
      title="Production work, names withheld"
      value="Client confidential"
    >
      {caseStudies.map((study) => (
        <Row
          key={study.slug}
          meta={["Client confidential", "Placeholder copy"]}
          title={study.name}
          text={study.summary}
          link={{ href: `/work/${study.slug}`, label: "Read the case study" }}
          demo={demos[study.slug]}
        />
      ))}
    </Channel>
  );
}
