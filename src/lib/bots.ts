/**
 * Programs that say what they are. Every browser starts with Mozilla or Opera
 * and none calls itself "compatible" or gives a web address any more. Cubot is
 * a phone. The migration `remove_bot_views` cleaned the old views with the same
 * pattern, so it only uses what Postgres understands too.
 */
export const botPattern =
  /^(?!mozilla|opera)|compatible|https?:|(?<!cu)bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|pingdom|externalhit|externalagent|preview|-google|google-|phantomjs|puppeteer|playwright|selenium/i;

export const isBot = (userAgent: string) => botPattern.test(userAgent);
