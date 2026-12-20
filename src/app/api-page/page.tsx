import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "/api-page",
  "Scan API reference",
  "Integrate CrawlScope with your workflow. Send a URL, stream live progress and read the JSON audit report with copyable examples and error handling guidance.",
);
import { Guide, Snippet } from "@/components/Guide";

export default function API() {
  return (
    <Guide
      kind="Developer reference"
      title="Scan API"
      intro="Submit one public page for analysis. Read the finished JSON report or stream updates as the browser works."
      sections={[
        [
          "endpoint",
          "Endpoint",
          <>
            <div className="endpoint">
              <b>POST</b>/api/scan
            </div>
            <p>
              Use the same origin as your CrawlScope installation. No API key is
              required by the app. Requests run synchronously. Allow enough time
              for Chrome to launch, load the page and finish Lighthouse.
            </p>
            <Snippet name="Shell · local development">
              {
                'curl -X POST http://localhost:3000/api/scan \\\n  -H "Content-Type: application/json" \\\n  -d \'{"url":"https://example.com","device":"mobile"}\''
              }
            </Snippet>
          </>,
        ],
        [
          "request",
          "Request body",
          <>
            <p>Send a JSON object with Content-Type application/json.</p>
            <dl>
              <div>
                <dt>
                  url <small>Required</small>
                </dt>
                <dd>
                  String up to 2,048 characters. HTTP and HTTPS are supported on
                  their default ports. Without a scheme the scanner uses HTTPS.
                  Private destinations and URLs with credentials are excluded.
                </dd>
              </div>
              <div>
                <dt>
                  device <small>Optional</small>
                </dt>
                <dd>
                  Use desktop or mobile. The default is desktop. This selects
                  the Lighthouse profile for a single audit.
                </dd>
              </div>
            </dl>
            <Snippet name="JavaScript · same origin">{`const response = await fetch("/api/scan", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ url: "https://example.com", device: "desktop" })
})
const data = await response.json()
if (!response.ok || !data.success) throw new Error(data.error)
const { source, warnings, lighthouse, checks } = data.report
console.log(source, warnings, lighthouse.performance ?? "Unavailable")
console.table(checks.filter(check => check.status === "issue"))`}</Snippet>
          </>,
        ],
        [
          "response",
          "Response fields",
          <>
            <p>
              A successful response contains success and report. Always inspect
              source and warnings. A limited report is a valid response even
              when the destination denied access.
            </p>
            <dl>
              {[
                [
                  "source",
                  "browser for rendered HTML, html for source-only analysis, limited for restricted or unusable pages.",
                ],
                [
                  "url, finalUrl",
                  "Submitted URL and optional final destination after redirects.",
                ],
                [
                  "scannedAt, scanDuration",
                  "ISO start timestamp and elapsed time in milliseconds.",
                ],
                [
                  "lighthouse",
                  "Optional performance, accessibility, bestPractices and seo scores. Check for missing keys before calculating anything.",
                ],
                [
                  "metrics",
                  "Lab readings with name, value, unit, goal and fix. CLS has no unit.",
                ],
                [
                  "checks",
                  "Findings with id, category, title, status, evidence, why, fix and an optional link.",
                ],
                [
                  "screenshots, meta",
                  "Optional JPEG data URLs by viewport and document details such as title, h1 and HTML size.",
                ],
              ].map(([key, text]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
            <Snippet name="JSON · restricted response example">
              {JSON.stringify(
                {
                  success: true,
                  report: {
                    url: "https://example.com/",
                    device: "desktop",
                    source: "limited",
                    scannedAt: "2026-01-01T00:00:00.000Z",
                    scanDuration: 1500,
                    statusCode: 403,
                    warnings: ["The site restricted access."],
                    lighthouse: {},
                    checks: [],
                    metrics: [],
                    screenshots: {},
                  },
                },
                null,
                2,
              )}
            </Snippet>
          </>,
        ],
        [
          "progress",
          "Streaming progress",
          <>
            <p>
              Set Accept to application/x-ndjson. Each line is a JSON event.
              Stage messages can vary when the scanner uses a fallback. The last
              event contains either the report or an error. Never treat a stage
              name as completion.
            </p>
            <Snippet name="Shell · unbuffered stream">{`curl -N http://localhost:3000/api/scan \\
  -H 'Accept: application/x-ndjson' \\
  -H 'Content-Type: application/json' \\
  -d '{"url":"example.com"}'`}</Snippet>
            <p>
              Buffer incomplete lines across network chunks. If the connection
              closes before a terminal event, mark the scan as interrupted. The
              HTTP status can still be 200 for a streamed error.
            </p>
          </>,
        ],
        [
          "errors",
          "Errors and retries",
          <>
            <dl>
              <div>
                <dt>400 · Invalid input</dt>
                <dd>
                  Correct the request format, URL or device. Validation errors
                  return JSON even when streaming was requested.
                </dd>
              </div>
              <div>
                <dt>422 · No report</dt>
                <dd>
                  The JSON endpoint could not retrieve a usable page. Check
                  public availability before retrying.
                </dd>
              </div>
              <div>
                <dt>429 · Busy</dt>
                <dd>
                  The worker already has two active scans. Queue requests and
                  retry with increasing delays.
                </dd>
              </div>
            </dl>
            <blockquote>
              A 403 in report.statusCode describes the target website. It is
              separate from the status returned by the CrawlScope API.
            </blockquote>
          </>,
        ],
        [
          "limits",
          "Operational limits",
          <>
            <p>
              Each request scans one page. There is no job queue or stored
              result identifier. Save the response on the client if you need it
              later. The scanner has a 104-second internal deadline. The hosting
              platform may apply a shorter limit.
            </p>
            <p>
              Reports can contain screenshots and resource URLs. Review the{" "}
              <a href="/privacy">privacy policy</a> before logging or sharing a
              payload. For exact TypeScript definitions, see src/types/audit.ts
              in the project.
            </p>
          </>,
        ],
      ]}
    />
  );
}
