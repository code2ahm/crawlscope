import {
  ArrowUpRight,
  Monitor,
  Timer,
  Scaling,
  Gauge,
  MousePointerClick,
} from "lucide-react";
import { Scores, Checks } from "./ResultsDashboard";
import type { AuditReport } from "@/types/audit";
export const sample: AuditReport = {
  url: "https://vercel.com/",
  device: "desktop",
  source: "browser",
  scannedAt: "",
  scanDuration: 0,
  warnings: [],
  screenshots: {},
  meta: {
    title: "Vercel | AI Cloud",
    description:
      "Build, preview and deploy web applications from one platform.",
    h1: "Build and deploy on the AI Cloud.",
    wordCount: 862,
    bytes: 87120,
  },
  lighthouse: {
    performance: 86,
    accessibility: 96,
    bestPractices: 100,
    seo: 92,
  },
  metrics: [
    {
      name: "First Contentful Paint",
      value: 1100,
      unit: "ms",
      goal: 1800,
      fix: "Prioritize the first viewport.",
    },
    {
      name: "Total Blocking Time",
      value: 148,
      unit: "ms",
      goal: 200,
      fix: "Break long tasks into smaller chunks.",
    },
    {
      name: "Largest Contentful Paint",
      value: 2900,
      unit: "ms",
      goal: 2500,
      fix: "Preload the hero image and remove lazy loading from it.",
    },
    {
      name: "Cumulative Layout Shift",
      value: 0.03,
      unit: "",
      goal: 0.1,
      fix: "Reserve image dimensions.",
    },
  ],
  checks: [
    {
      id: "images",
      status: "issue",
      title: "Improve image delivery",
      category: "performance",
      evidence: [
        "/images/hero.png · 428 KB potential savings",
        "Rendered at 840 × 520, downloaded at 2520 × 1560",
      ],
      why: "The hero image is larger than its display area. Extra bytes delay the largest visible element.",
      fix: "Generate 840 px and 1680 px WebP variants and use srcset and sizes so the browser chooses a suitable file. Check the transfer size in Network after deploying.",
    },
    {
      id: "links",
      status: "issue",
      title: "Give links descriptive names",
      category: "accessibility",
      evidence: ["footer a.social-link · icon without text"],
      why: "A screen reader cannot announce the link destination.",
      fix: 'Add aria-label="Visit GitHub" to the icon link and verify its name in the Accessibility panel.',
    },
    {
      id: "scripts",
      status: "review",
      title: "Reduce unused JavaScript",
      category: "performance",
      evidence: ["/static/editor.js · 81 KB unused on initial load"],
      why: "The browser downloads editor features before they are needed.",
      fix: "Load the editor with a dynamic import when a visitor opens it. Check the Coverage panel after a fresh reload.",
    },
    {
      id: "structure",
      status: "review",
      category: "content",
      title: "Keep heading levels in sequence",
      evidence: ["H2 → H4 · Platform updates"],
      why: "Visitors using heading shortcuts may miss the relationship between sections.",
      fix: "Change the H4 to H3 under its parent H2. Use a CSS class to preserve the visual style.",
    },
    {
      id: "lang",
      status: "pass",
      category: "accessibility",
      title: "Document language is defined",
      evidence: ['<html lang="en">'],
      why: "A language tag helps screen readers choose the right pronunciation.",
      fix: "",
    },
    {
      id: "viewport",
      status: "pass",
      category: "technical",
      title: "Page uses the device width",
      evidence: ["width=device-width, initial-scale=1"],
      why: "Mobile devices can size the layout to their screen.",
      fix: "",
    },
    {
      id: "console",
      status: "pass",
      category: "bestPractices",
      title: "No console errors during page load",
      evidence: ["No errors recorded in this visit."],
      why: "Console errors can reveal broken scripts and missing assets.",
      fix: "",
    },
    {
      id: "title",
      status: "pass",
      title: "Page has a title",
      category: "seo",
      evidence: ["A non-empty title was found."],
      why: "Titles identify a page in search results.",
      fix: "",
    },
  ],
};
export function Sample() {
  return (
    <section className="wrap sample panel">
      <div className="sampleTop">
        <b>
          <i />
          vercel.com
        </b>
        <span className="tag">Sample report</span>
        <span className="spacer" />
        <span className="mode">
          <Monitor size={16} />
          Desktop
        </span>
        <a href="/sample">
          View full report <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="miniOverview">
        <div className="miniSite" aria-label="Illustrative website preview">
          <div>
            ▲ Vercel <span>•••</span>
          </div>
          <b>
            Build and deploy
            <br />
            on the AI Cloud.
          </b>
          <svg viewBox="0 0 240 64" aria-hidden>
            <defs>
              <linearGradient id="spectrum">
                <stop stopColor="#2185ff" />
                <stop offset=".45" stopColor="#e951ff" />
                <stop offset="1" stopColor="#ff7328" />
              </linearGradient>
            </defs>
            {Array.from({ length: 15 }, (_, i) => (
              <path
                key={i}
                d={
                  "M0 " +
                  (24 + i * 3) +
                  " Q70 " +
                  (75 - i * 2) +
                  " 120 34 T240 " +
                  (16 + 3 * i)
                }
                fill="none"
                stroke="url(#spectrum)"
                strokeOpacity=".6"
                strokeWidth=".85"
              />
            ))}
            <path d="M98 46L120 8L142 46Z" fill="white" />
          </svg>
        </div>
        <Scores scores={sample.lighthouse} />
      </div>
      <div className="miniVitals">
        {(
          [
            [Timer, "First paint", "1.1 s"],
            [Gauge, "Largest paint", "2.9 s"],
            [MousePointerClick, "Blocking time", "148 ms"],
            [Scaling, "Layout shift", "0.03"],
          ] as const
        ).map(([Icon, label, value]) => (
          <div key={label}>
            <Icon size={16} />
            {label}
            <b>{value}</b>
          </div>
        ))}
      </div>
      <Checks checks={sample.checks.slice(0, 3)} preview />
    </section>
  );
}
