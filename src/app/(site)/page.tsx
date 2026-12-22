import { About } from "@/components/site/home/about";
import { CaseStudies } from "@/components/site/home/case-studies";
import { Contact } from "@/components/site/home/contact";
import { Hero } from "@/components/site/home/hero";

import { Notes } from "@/components/site/home/notes";
import { NumbersStrip } from "@/components/site/home/numbers-strip";
import { OrbitThread } from "@/components/site/home/orbit-thread";
import { Products } from "@/components/site/home/products";
import { caseStudies, products } from "@/content/work";
import { getHomeNotes } from "@/lib/data/notes";
import { JsonLd, pageMetadata, personLd, personRef } from "@/lib/seo";
import { home, person, siteUrl } from "@/site.config";

const title = `${person.name} · Full-stack Product Engineer in ${home.city}`;
const description = `${person.name} is a full-stack product engineer in ${home.city}. Production fintech for clients, plus his own apps: WealthDash, PlanFlip and Fake News Detector.`;

/** The home page shows the two live apps and one case study; /work has them all */
const HOME_PRODUCTS = 2;
const HOME_CASES = 1;

// The build runs where the database can't be reached, so this waits for a visit
export const dynamic = "force-dynamic";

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
        <Products limit={HOME_PRODUCTS} />
        <CaseStudies
          limit={HOME_CASES}
          hidden={[
            ...products.slice(HOME_PRODUCTS),
            ...caseStudies.slice(HOME_CASES),
          ]}
        />

        <Notes {...homeNotes} />
        <About />
        <Contact />
        <OrbitThread />
      </div>
    </>
  );
}
