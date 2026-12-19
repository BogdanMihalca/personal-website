import { notFound } from "next/navigation";

// The site has two root layouts, so Next.js cannot pick one for unknown URLs.
// This sends them all to the site's own 404 page.
export default function MissingPage() {
  notFound();
}
