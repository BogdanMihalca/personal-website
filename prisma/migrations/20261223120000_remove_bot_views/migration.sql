-- Finds the views of one note, and whether a visitor is already counted
CREATE INDEX "PostView_postId_ipAddress_idx" ON "PostView"("postId", "ipAddress");

-- Views from programs, counted before the site left them out.
-- The pattern is botPattern in src/lib/bots.ts.
DELETE FROM "PostView" WHERE "userAgent" ~* '^(?!mozilla|opera)|compatible|https?:|(?<!cu)bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|pingdom|externalhit|externalagent|preview|-google|google-|phantomjs|puppeteer|playwright|selenium';
