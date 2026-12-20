import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "/features",
  "Website audit features",
  "Explore Lighthouse scoring, page speed metrics, search visibility checks, accessibility findings, viewport previews and report exports in CrawlScope.",
);
import {
  ArrowRight,
  Gauge,
  Search,
  Accessibility,
  FileText,
  Code2,
  Monitor,
  ShieldCheck,
  Check,
  FileJson,
  FileCode2,
  Printer,
} from "lucide-react";

const tools = [
  [
    Gauge,
    "Performance",
    "Trace the wait between entering a URL and seeing the page.",
    [
      "Paint times and main-thread blocking",
      "Layout stability and image sizing",
      "Script and resource delivery",
    ],
  ],
  [
    Accessibility,
    "Accessibility",
    "Identify barriers for keyboard and screen reader users.",
    [
      "Accessible names and form labels",
      "Color contrast and touch targets",
      "Landmarks and heading order",
    ],
  ],
  [
    Search,
    "Search visibility",
    "Check what search engines can discover about the page.",
    [
      "Titles and meta descriptions",
      "Canonical links and indexing rules",
      "Descriptive links and image alternatives",
    ],
  ],
  [
    ShieldCheck,
    "Best practices",
    "Surface browser warnings that can affect everyday use.",
    [
      "Console errors and deprecated features",
      "Image proportions and resolution",
      "Secure page delivery",
    ],
  ],
  [
    Code2,
    "Technical health",
    "Understand what the server and browser actually returned.",
    [
      "Response status and final destination",
      "Mobile viewport configuration",
      "HTML size and source-only warnings",
    ],
  ],
  [
    FileText,
    "Content structure",
    "Review the document from the perspective of its readers.",
    [
      "Primary heading and page outline",
      "Approximate word count",
      "Open Graph sharing metadata",
    ],
  ],
] as const;
export default function Features() {
  return (
    <main className="featurePage">
      <div className="guideHero">
        <div>
          <small>
            <Gauge size={16} />
            Features
          </small>
          <h1>Inside a website audit</h1>
          <p>
            Follow a page from the first request to the final render, then
            decide what to fix using evidence from the browser.
          </p>
          <a className="primary" href="/">
            Run an audit <ArrowRight size={16} />
          </a>
        </div>
      </div>
      <div className="featureBody">
        <div className="featureGrid">
          {tools.map(([Icon, title, intro, points]) => (
            <article key={title}>
              <span>
                <Icon size={23} />
              </span>
              <h2>{title}</h2>
              <p>{intro}</p>
              {points.map((p) => (
                <div key={p}>
                  <Check size={15} />
                  {p}
                </div>
              ))}
            </article>
          ))}
        </div>
        <section className="process">
          <div>
            <Monitor />
            <h2>From URL to report</h2>
            <p>
              Compare two viewport previews of the same document. The chosen
              device determines which Lighthouse profile runs.
            </p>
            <a href="/sample">
              Explore the sample report <ArrowRight size={16} />
            </a>
          </div>
          <ol>
            {[
              [
                "Connect",
                "Validate the public URL and launch an isolated Chromium session.",
              ],
              [
                "Measure",
                "Run Lighthouse for the selected device and observe the page load.",
              ],
              [
                "Inspect",
                "Read page structure and capture previews when available. Detected verification pages get a limited report.",
              ],
              [
                "Prioritize",
                "Filter findings by category or status. Open an issue for the affected elements, its impact and a suggested fix.",
              ],
            ].map(([title, text]) => (
              <li key={title}>
                <b>{title}</b>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="formats">
          <h2>Take the findings with you</h2>
          <p>Choose a format for the people who will use the report.</p>
          <div>
            {(
              [
                [FileText, "Markdown", "Project issues"],
                [FileCode2, "HTML", "Offline reading"],
                [Printer, "Print or PDF", "Team reviews"],
                [FileJson, "JSON", "Custom integrations"],
              ] as const
            ).map(([Icon, name, desc]) => (
              <a href="/docs#exporting" key={name}>
                <Icon />
                <b>{name}</b>
                <small>{desc}</small>
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
