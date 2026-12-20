import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "/",
  "CrawlScope | Free Website Audit for SEO, Speed and Accessibility",
  "Run a free desktop or mobile Lighthouse audit. Find performance, SEO and accessibility issues, review suggested fixes and export your report. No sign-up needed.",
);
import { LandingPage } from "@/components/LandingPage";
import { Sample } from "@/components/Sample";
import { Globe2, ScanLine, ListChecks } from "lucide-react";
export default function Home() {
  return (
    <main>
      <LandingPage />
      <Sample />
      <section id="how" className="wrap">
        <h2>How it works</h2>
        <div className="three">
          <article>
            <Globe2 />
            <h3>Choose a page</h3>
            <p>
              Paste a public URL and pick a desktop or mobile audit. Each scan
              focuses on one page.
            </p>
          </article>
          <article>
            <ScanLine />
            <h3>Watch the audit</h3>
            <p>
              Follow live updates as Chrome opens the page and Lighthouse
              measures the experience.
            </p>
          </article>
          <article>
            <ListChecks />
            <h3>Work through fixes</h3>
            <p>
              Expand an issue to see affected elements, why they matter and what
              to change. Scan again to verify your work.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
