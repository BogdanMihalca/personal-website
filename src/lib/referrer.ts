const SEARCH =
  /(^|\.)(google|bing|yahoo|duckduckgo|ecosia|qwant|startpage|yandex|baidu)\.|^search\.brave\.com$/;
const SOCIAL =
  /(^|\.)(twitter|x|facebook|instagram|threads|linkedin|reddit|youtube|pinterest|tiktok|bsky)\.(com|net|app)$|^(t\.co|lnkd\.in|t\.me|news\.ycombinator\.com)$/;

/** Older views kept the whole address, newer ones only the host. */
function hostOf(referrer: string) {
  const address = referrer.includes("://") ? referrer : `https://${referrer}`;
  return URL.canParse(address) ? new URL(address).hostname : "";
}

/** The kind of place a reader came from. */
export function sourceOf(referrer: string): "Search" | "Social" | "Other" {
  const host = hostOf(referrer);
  if (SEARCH.test(host)) return "Search";
  return SOCIAL.test(host) ? "Social" : "Other";
}
