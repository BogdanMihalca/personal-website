import Script from "next/script";

/**
 * Umami: no cookies and no personal data, so no consent banner. Nothing loads
 * until both values are set at build time.
 */
export function Analytics() {
  const src = process.env.NEXT_PUBLIC_UMAMI_SRC;
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  if (!src || !websiteId) return null;
  return <Script src={src} data-website-id={websiteId} strategy="lazyOnload" />;
}
