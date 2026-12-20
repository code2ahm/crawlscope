# CrawlScope v2.0

CrawlScope now shows which parts of a page it could measure, which findings need attention and how to verify a fix. This release replaces the previous scanner, report interface and API report format.

[Explore the sample report](https://crawlscope.vercel.app/sample) · [Read the audit guide](https://crawlscope.vercel.app/docs) · [API reference](https://crawlscope.vercel.app/api-page)

## Running an audit

- Choose a desktop or mobile Lighthouse profile. The URL animation, live stage messages and elapsed timer stay visible until the server returns a result.
- Lighthouse runs before screenshots. A missed paint or eligible browser error can trigger one fresh measurement at the resolved address if enough time remains.
- When the browser cannot finish, CrawlScope reports available page checks without inventing scores or timings. Detected verification pages produce a limited report without challenge screenshots, extracted content or scores.
- The scanner checks public destinations, including browser subrequests and redirects. Each worker accepts up to two concurrent scans.

## Reading the report

- The overall ring shows the rounded mean of Performance, Accessibility, Best Practices and SEO. All four scores are required. Any category below 50 calls for immediate review, even when the average is high.
- Search checks by name, selector or resource. Filter by category or result and expand a finding for evidence, impact and suggested changes.
- Compare viewport previews and inspect the response status, final address, device, duration and timestamp in the responsive dashboard.
- Export JSON, Markdown or HTML, or print the current view to PDF. The report explains how to compare repeated runs under similar conditions.
- The redesigned home page, sample report, feature index, documentation, API reference and privacy policy include updated navigation and social previews.

## Breaking changes for API clients

The endpoint is still `POST /api/scan`. The request accepts `url` and optional `device` (`desktop` by default or `mobile`). JSON remains the default response. Use `Accept: application/x-ndjson` to stream stage events followed by the terminal success or error object.

- Check `report.source` and `report.warnings` first. A successful response may be limited. Browser results may contain only some measurements.
- Treat the four keys in `report.lighthouse` as optional. The UI computes the overall score. Do not rely on the previous weighted `report.overall` field.
- Replace category-specific arrays and priority lists with `report.checks`. Filter by `category` and `status` (`issue`, `review` or `pass`).
- Read `report.metrics` instead of the former vitals object. Total Blocking Time is a lab measurement. CrawlScope no longer estimates real-user INP from it.
- See [the TypeScript schema](https://github.com/code2ahm/crawlscope/blob/v2.0/src/types/audit.ts) for optional fields and event types.

## Upgrading and operating

Use Node.js 22.19 or newer and run `npm ci` followed by `npm run build`. Local installations can set `CHROME_PATH`. Linux deployments can use bundled Chromium. Allow 120 seconds for the scan function and verify memory, network access and streaming on your host.

Scores can vary with server latency, third-party resources and device load. Verification detection is heuristic. A scan cannot guarantee that every site accepts automated requests. Run untrusted pages in an isolated environment with network restrictions and rate limits.

[Compare all changes since the previous main revision](https://github.com/code2ahm/crawlscope/compare/bb7e12d...v2.0)
