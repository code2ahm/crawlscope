import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "/privacy",
  "Privacy policy",
  "Learn how CrawlScope processes submitted URLs, website content and screenshots, and what to consider before sharing an exported audit report.",
);
import { Guide } from "@/components/Guide";

export default function Privacy() {
  return (
    <Guide
      kind="Privacy"
      title="Privacy policy"
      intro="What happens to a URL when you run an audit, what appears in your report and how to keep sensitive information out of it."
      sections={[
        [
          "scope",
          "What we scan",
          <>
            <p>
              CrawlScope opens the submitted public page in a new browser
              session. Chrome follows redirects and loads resources requested by
              the page. Lighthouse analyzes the browsing experience and the
              scanner reads the document structure.
            </p>
            <p>
              The scanner does not sign in or intentionally submit forms.
              Scripts on the destination page can still make requests when it
              opens.
            </p>
          </>,
        ],
        [
          "data",
          "Data we process",
          <>
            <p>
              No account, email address or sign-in is required. The scanner
              receives the URL and the selected device profile. A report can
              contain the destination address, page text, metadata, element
              snippets, resource addresses, timings and screenshots.
            </p>
            <blockquote>
              Use public URLs only. Remove access tokens, reset links, customer
              identifiers and private query parameters before running a scan.
            </blockquote>
          </>,
        ],
        [
          "storage",
          "Storage and history",
          <>
            <p>
              The app has no persistent report database. Scan results are
              assembled in memory and returned to the requesting browser.
              Reloading a scan requests a new audit.
            </p>
            <p>
              The address you enter becomes part of the scan URL. It may remain
              in browser history or synced browsing records. Clear that history
              and delete local exports separately if needed.
            </p>
          </>,
        ],
        [
          "screenshots",
          "Screenshots and exports",
          <>
            <p>
              Previews may capture names, images and visible page content. A
              detected verification challenge is excluded from the report.
              Automated detection can miss unusual pages, so review the output
              before sharing it.
            </p>
            <p>
              JSON can include image data. A PDF can include the selected
              preview. Exported files remain under your control on the device or
              storage service where you save them.
            </p>
          </>,
        ],
        [
          "services",
          "Third-party services",
          <>
            <p>
              The destination server and any services embedded on the page may
              receive requests from the scanner. They can apply their own
              logging, cookies and privacy practices. A new scan does not reuse
              your personal browser session.
            </p>
            <p>
              CrawlScope runs Lighthouse on the scanning server. The app does
              not include advertising pixels or require an analytics account.
              Following an external link takes you to a site with its own
              policies.
            </p>
          </>,
        ],
        [
          "logs",
          "Server logs",
          <>
            <p>
              Hosting infrastructure can record request times, IP addresses,
              routes, response status and error information. Scanner diagnostics
              may contain parts of the submitted URL. Infrastructure log
              retention depends on the host and its configuration.
            </p>
          </>,
        ],
        [
          "children",
          "Children’s privacy",
          <p>
            CrawlScope is a website development tool. It does not ask for a
            child’s personal information. Please avoid submitting pages
            containing private information about children.
          </p>,
        ],
        [
          "contact",
          "Changes and contact",
          <>
            <p>
              Updates to this policy will appear on this page when the scanning
              or storage behavior changes.
            </p>
            <p>
              For general questions,{" "}
              <a href="https://github.com/code2ahm/crawlscope/issues">
                open a GitHub issue
              </a>
              . Issues are public. Omit sensitive URLs, screenshots, credentials
              and personal details.
            </p>
          </>,
        ],
      ]}
    />
  );
}
