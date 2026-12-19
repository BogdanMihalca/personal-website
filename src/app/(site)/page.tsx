import type { Metadata } from "next";
import { About } from "@/components/site/home/about";
import { CaseStudies } from "@/components/site/home/case-studies";
import { Contact } from "@/components/site/home/contact";
import { Hero } from "@/components/site/home/hero";
import { Notes } from "@/components/site/home/notes";
import { NumbersStrip } from "@/components/site/home/numbers-strip";
import { Products } from "@/components/site/home/products";
import { getHomeNotes } from "@/lib/data/home";
import { home, person } from "@/site.config";

export const revalidate = 3600;

const title = `${person.name} · Full-stack Product Engineer in ${home.city}`;
const description = `${person.name} is a full-stack product engineer in ${home.city}. Production fintech for clients, plus his own apps: WealthDash and PlanFlip.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", type: "website" },
};

export default async function HomePage() {
  const { notes, total } = await getHomeNotes();

  return (
    <>
      <Hero />
      <NumbersStrip notesWritten={total} />
      <Products />
      <CaseStudies />
      <Notes notes={notes} total={total} />
      <About />
      <Contact />
    </>
  );
}
