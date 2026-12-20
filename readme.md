# CrawlScope v2.0

[Website](https://crawlscope.vercel.app) · [Sample report](https://crawlscope.vercel.app/sample) · [Release notes and migration guide](CHANGELOG.md)

![CrawlScope homepage and sample report](public/preview1.png)

Audit a single public website URL on desktop or mobile. The Next.js application runs Lighthouse in Chromium, checks the rendered HTML with Cheerio and streams progress to the browser. No account or report database is required.

## Local development

Use Node.js 22.19 or newer and npm. Install Chrome on Windows or macOS, or point CHROME_PATH at a Chromium executable. Linux hosts can use the bundled serverless Chromium binary when no system browser is found.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Next development output goes to .next-dev so a production build can run alongside it.

## Checks and preview

```sh
npm test
npm run typecheck
npm run build
npm start -- -H 127.0.0.1 -p 4188
```

In another terminal, run `node tests/browser.mjs` for responsive layout checks, a live mobile audit of example.com and a simulated restricted response. Run `node tests/desktop.mjs` for a desktop audit of devahm.xyz, or set AUDIT_HOST to check another public page. Set BASE_URL to change the preview address and CHROME_PATH to select another browser. Screenshots go in .cache.

## How it works

- POST /api/scan accepts JSON such as `{"url":"https://example.com/","device":"mobile"}`. The default is desktop. Send Accept application/x-ndjson for newline-delimited stage events followed by a terminal result. Without this header the endpoint returns a single JSON document.
- The response uses success plus report or error. This rewrite changes the original report schema. See src/types/audit.ts. Scores are optional, metrics are measured values, and checks are a single list with category, status, evidence, explanation and fix.
- The browser source means rendered HTML was available. Check warnings and lighthouse for missing lab data. An HTML-only fallback cannot evaluate JavaScript changes. A limited report withholds scores, page content and previews when access is restricted or the response cannot be audited.
- Screenshots show two viewport widths of the same document. Only the selected Lighthouse device profile is scored. Total Blocking Time is a lab observation. Real-user INP is not measured.
- Verification detection uses response status, headers and page patterns. Custom walls can be missed and unusual pages may match those patterns. No bypass is attempted.
- Scans stop waiting after about 104 seconds, within the configured 120-second function budget. The browser client also handles disconnects and timeouts. The API limits concurrent work per process.

## Hosting

Use a Node runtime with Chromium support, outbound public web access and enough memory for Chrome and Lighthouse. Check cold starts, function size, available memory and streaming on the target host. Put the scanner behind request rate limits and run untrusted pages in an isolated environment with network egress restrictions. The application filters local and private destinations and uses a per-scan browser proxy. These controls do not replace isolation.

Use only public URLs without tokens or credentials. Browser history, platform logs, captured page content and exported reports can contain sensitive information. Review reports before sharing.
