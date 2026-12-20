import { About } from "@/components/site/home/about";
import { CaseStudies } from "@/components/site/home/case-studies";
import { Contact } from "@/components/site/home/contact";
import { Hero } from "@/components/site/home/hero";
import { JourneyStrip } from "@/components/site/home/journey-strip";
import { Notes } from "@/components/site/home/notes";
import { NumbersStrip } from "@/components/site/home/numbers-strip";
import { OrbitThread } from "@/components/site/home/orbit-thread";
import { Products } from "@/components/site/home/products";
import { getHomeNotes } from "@/lib/data/notes";
import { JsonLd, pageMetadata, personLd, personRef } from "@/lib/seo";
import { home, person, siteUrl } from "@/site.config";

const title = `${person.name} · Full-stack Product Engineer in ${home.city}`;
const description = `${person.name} is a full-stack product engineer in ${home.city}. Production fintech for clients, plus his own apps: WealthDash and PlanFlip.`;

export const metadata = pageMetadata({
  path: "/",
  title,
  absoluteTitle: title,
  description,
});

export default async function HomePage() {
  const homeNotes = await getHomeNotes();

  return (
    <>
      <JsonLd data={personLd} />
      <JsonLd
        data={{
          "@type": "WebSite",
          name: person.name,
          url: siteUrl,
          author: personRef,
        }}
      />
      <div className="journey">
        <Hero />
        <NumbersStrip notesWritten={homeNotes.total} />
        <Products />
        <CaseStudies />
        <JourneyStrip />
        <Notes {...homeNotes} />
        <About />
        <Contact />
        <OrbitThread />
      </div>
    </>
  );
}
