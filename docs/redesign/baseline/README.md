# Baseline: the site before the redesign

Measured on 19 Dec 2026 against https://bogdanmihalca.com, before any redesign code shipped.

## Lighthouse, mobile

Lighthouse 13.9.1, default mobile throttling, headless Chrome, three runs per page. The table shows the median run, with the performance range in brackets.

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS | JavaScript | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | 99 (99–99) | 96 | 81 | 92 | 1.2 s | 90 ms | 0 | 653 KB | 2216 KB |
| Blog list | 84 (82–85) | 96 | 81 | 92 | 4.4 s | 12 ms | 0 | 678 KB | 1010 KB |
| Blog post | 94 (91–95) | 96 | 81 | 83 | 3.0 s | 20 ms | 0.013 | 666 KB | 806 KB |
| Legal (privacy) | 100 (100–100) | 92 | 81 | 91 | 1.0 s | 4 ms | 0 | 655 KB | 736 KB |

- JavaScript and Total are transfer sizes for the whole page load, third parties included (164 KB of the JavaScript is third-party).
- On Home the LCP element is a line of terminal text. On the blog it is the cover image.
- Failing on every page: icon links with no accessible name, a vague "learn more" link, a deprecated API warning.
- INP needs real visitors, so a lab run cannot measure it. TBT is the stand-in here.

## First-load JavaScript

Gzipped scripts referenced by the HTML, measured on a local production build. The budget in section 8 is 120 KB.

| Page | Size |
| --- | --- |
| Home | 364 KB |
| Blog list | 333 KB |
| Legal (privacy) | 312 KB |

## URLs that must keep resolving

126 URLs returned 200: 100 posts, 16 categories and 10 others. The list is in [urls.txt](urls.txt); Phase 2 checks against it. `/blog` also takes `page`, `q`, `categories` and `tags`, and category pages take `page`, `q` and `tags`.

## Crawl findings

- The sitemap lists 97 of 100 posts. Missing:
- `/blog/ai-supply-chains-leaking-secrets-and-what-id-change-today`
- `/blog/agentic-ai-is-turning-cyberattacks-into-assembly-lines`
- `/blog/ai-compute-arms-race-leaving-earth-changes-everything`
- A post that does not exist returns 200 with "Post Not Found" instead of 404.
- Home, the blog list and the four legal pages share one title and the "Cyberpunk-themed" description. They have no canonical, Open Graph or JSON-LD. Category pages also lack all three.
- 105 of 122 HTML pages do not have exactly one `h1`.
- Structured data on posts links the author to `/author/<id>`, which is a 404.
- `/cv.pdf` is a 404 today. The current CV is at `/resume.pdf`.
- Cloudflare does not cache any HTML page.

## Not measured

- **Search Console:** needs an export from the property owner.
- **Real-user vitals:** no field data was available.

## Screenshots

In [screenshots](screenshots), at 1440 px and 390 px. The current site has one dark theme.
