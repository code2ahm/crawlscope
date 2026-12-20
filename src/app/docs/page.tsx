import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "/docs",
  "Website audit guide",
  "Learn how to run a desktop or mobile audit, interpret Lighthouse scores, compare repeated scans, investigate partial results and export your findings.",
);
import { Guide } from "@/components/Guide";
import { comparisonNote } from "@/lib/summary";

export default function Docs() {
  return (
    <Guide
      kind="Documentation"
      title="Using CrawlScope"
      intro="From your first scan to a verified fix. Learn what each check measures, where to find the evidence and how to compare results."
      sections={[
        [
          "getting-started",
          "Getting started",
          <>
            <h3>Run your first audit</h3>
            <ol>
              <li>
                Open the <a href="/">scanner</a> and paste a public page
                address. A domain without a scheme opens over HTTPS.
              </li>
              <li>
                Choose Desktop or Mobile. This affects the Lighthouse viewport,
                device profile and throttling settings.
              </li>
              <li>
                Select Run audit. The live view follows the browser and
                Lighthouse stages. You can cancel at any point.
              </li>
              <li>
                Review the final URL and warnings before interpreting scores. A
                redirect can change the page being measured.
              </li>
            </ol>
            <h3>Which URLs work?</h3>
            <p>
              Use an HTTP or HTTPS page on its default port. Local networks,
              embedded credentials and custom ports are excluded. A scan covers
              one page and its resources. To audit a product page and the
              checkout, run each public URL separately.
            </p>
            <blockquote>
              Try the <a href="/sample">sample report</a> to explore the
              controls without requesting a website.
            </blockquote>
          </>,
        ],
        [
          "understanding-scores",
          "Understanding scores",
          <>
            <p>
              Each ring displays a Lighthouse category score out of 100.
              Performance combines weighted lab measurements. Accessibility, SEO
              and Best Practices use their own sets of checks. The number of
              passed checks alone cannot predict a category score.
            </p>
            <div className="bands">
              <b className="good">
                90–100 <small>Good</small>
              </b>
              <b className="medium">
                50–89 <small>Needs work</small>
              </b>
              <b className="bad">
                0–49 <small>Poor</small>
              </b>
            </div>
            <h3>How the overall score works</h3>
            <p>
              CrawlScope averages the four Lighthouse category scores equally
              and rounds to the nearest whole number. A missing category
              prevents the calculation. A zero counts toward the average.
            </p>
            <p>
              Any category below 50 calls for immediate review. If the lowest
              score is between 50 and 89, plan improvements. If every category
              reaches 90, monitor changes and check the remaining issues. These
              recommendations are based on automated checks only.
            </p>
            <h3>Why can scores change?</h3>
            <p>{comparisonNote}</p>
            <p>
              Missing scores appear as a dash. If no category is available, the
              score panel stays hidden. A genuine zero is still shown.
            </p>
          </>,
        ],
        [
          "measurements",
          "Lab measurements",
          <>
            <p>
              The marker on each bar shows the target. Expand the metric for a
              recommendation.
            </p>
            <dl>
              <div>
                <dt>First Contentful Paint</dt>
                <dd>
                  When the first text or image appears. Aim for 1,800 ms or
                  less. Check initial HTML delivery and blocking CSS.
                </dd>
              </div>
              <div>
                <dt>Largest Contentful Paint</dt>
                <dd>
                  When the largest visible image or text block renders. Aim for
                  2,500 ms or less. Check the hero image request and font
                  loading.
                </dd>
              </div>
              <div>
                <dt>Total Blocking Time</dt>
                <dd>
                  Time spent beyond the first 50 ms of long tasks during
                  loading. Aim for 200 ms or less. Profile expensive scripts.
                </dd>
              </div>
              <div>
                <dt>Cumulative Layout Shift</dt>
                <dd>
                  A unitless measure of unexpected movement. Aim for 0.1 or
                  less. Reserve space for images and embeds.
                </dd>
              </div>
            </dl>
            <p>
              Interaction to Next Paint depends on real interactions. Use field
              data to evaluate INP. CrawlScope reports Total Blocking Time
              separately.
            </p>
          </>,
        ],
        [
          "audit-checks",
          "Audit checks",
          <>
            <p>
              Search for a selector, resource URL or check name. Use the
              category menu to narrow the list. The checks you see depend on the
              elements Lighthouse and the HTML parser can evaluate.
            </p>
            <dl>
              {[
                [
                  "Performance",
                  "Loading, script execution, image delivery and layout stability.",
                ],
                [
                  "Accessibility",
                  "Labels, keyboard targets, language and contrast. Follow up with manual assistive technology testing.",
                ],
                [
                  "Best Practices",
                  "Browser errors, modern APIs and connection quality.",
                ],
                [
                  "SEO",
                  "Titles, descriptions, link text, canonical URLs and indexing directives.",
                ],
                [
                  "Technical",
                  "Viewport configuration and transport checks when the page source is available.",
                ],
                [
                  "Content",
                  "Heading structure, primary heading text and social preview metadata.",
                ],
              ].map(([name, description]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
          </>,
        ],
        [
          "priority-fixes",
          "Prioritizing fixes",
          <>
            <h3>Issue, Review and Passed</h3>
            <p>
              Start with Issue for failed checks. Review contains suggestions
              that need context, such as whether a page should be indexed.
              Passed records the checks that met the threshold on this run.
            </p>
            <h3>Work from the evidence</h3>
            <p>
              Open an item for the affected selector, snippet or resource when
              available. For example, if the report flags an unnamed icon
              button, inspect its accessible name, add a descriptive label, and
              confirm the new name in the browser accessibility tree. Rescan the
              same device profile.
            </p>
          </>,
        ],
        [
          "exporting",
          "Exporting reports",
          <>
            <p>
              Use Export in the report toolbar. Save the file before rescanning
              because previous results are not stored in a report library.
            </p>
            <dl>
              <div>
                <dt>Markdown</dt>
                <dd>
                  Text findings and fixes for project issues or pull requests.
                </dd>
              </div>
              <div>
                <dt>HTML</dt>
                <dd>
                  A standalone, readable text report that opens in a browser.
                </dd>
              </div>
              <div>
                <dt>JSON</dt>
                <dd>
                  Structured data for integrations, including available
                  screenshots. See the <a href="/api-page">API reference</a>.
                </dd>
              </div>
              <div>
                <dt>Print or PDF</dt>
                <dd>
                  Print the filtered view with details expanded. Clear filters
                  first if you want every check.
                </dd>
              </div>
            </dl>
          </>,
        ],
        [
          "troubleshooting",
          "Troubleshooting",
          <>
            <h3>Limited data available</h3>
            <p>
              Verification, a restricted response or a non-HTML page can prevent
              an audit. CrawlScope withholds detected challenge content and
              scores. If you own the site, open it normally and run Lighthouse
              in DevTools after verification.
            </p>
            <h3>Partial results</h3>
            <p>
              If Lighthouse stops early, the rendered document may still support
              page checks. An HTML-only result has no browser measurements and
              can miss text inserted by JavaScript. Check the final destination,
              then try that address directly.
            </p>
            <h3>Audit interrupted</h3>
            <p>
              Confirm the spelling and availability of the URL. If the scanner
              is busy, wait for an active audit to finish. A deployment with a
              shorter function timeout may close the connection early.
            </p>
          </>,
        ],
      ]}
    />
  );
}
