import type { Metadata } from "next";
import { pages, type PagePath } from "@/content/pages";
import { home, person, siteUrl } from "@/site.config";

interface PageMeta {
  path: string;
  title: string;
  /** The browser title when it should not get the "· Bogdan Mihalca" ending */
  absoluteTitle?: string;
  description: string;
}

/** The share image of a page; see app/og. */
export const shareImage = (path: string) =>
  `/og${path === "/" ? "/home" : path}`;

/** Title, description, canonical, Open Graph and Twitter tags in one go. */
export function pageMetadata({
  path,
  title,
  absoluteTitle,
  description,
}: PageMeta): Metadata {
  const images = [
    { url: shareImage(path), width: 1200, height: 630, alt: title },
  ];
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: {
      canonical: path,
      types: { "application/rss+xml": "/blog/rss.xml" },
    },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      siteName: person.name,
      locale: "en_US",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: "@MBC0714",
      images,
    },
  };
}

export const fixedPageMetadata = (path: PagePath): Metadata =>
  pageMetadata({ path, ...pages[path] });

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // Escape "<" so text from the database cannot close the script tag
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}

const personId = `${siteUrl}/#person`;

/** A short reference to the Person described in full on the home page. */
export const personRef = {
  "@type": "Person",
  "@id": personId,
  name: person.name,
  url: siteUrl,
  ...(person.portrait && { image: siteUrl + person.portrait.src }),
};

export const personLd = {
  ...personRef,
  jobTitle: person.role,
  email: `mailto:${person.email}`,
  ...(person.portrait && { image: siteUrl + person.portrait.src }),
  // Both degrees, as the timeline on the about page lists them
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of Oradea" },
  knowsLanguage: person.languages.map((code) => code.toLowerCase()),
  address: {
    "@type": "PostalAddress",
    addressLocality: home.city,
    addressCountry: home.country,
  },
  sameAs: [
    person.linkedin,
    person.github,
    person.instagram,
    ...(person.strava ? [person.strava] : []),
  ],
};

/** Breadcrumbs from the home page down: [name, path] pairs. */
export function Breadcrumbs({ trail }: { trail: [string, string][] }) {
  return (
    <JsonLd
      data={{
        "@type": "BreadcrumbList",
        itemListElement: [["Home", "/"] as const, ...trail].map(
          ([name, path], i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
            item: path === "/" ? siteUrl : siteUrl + path,
          })
        ),
      }}
    />
  );
}
