"use client";
import { useState } from "react";
import {
  ArrowRight,
  Monitor,
  Smartphone,
  Layers3,
  Gauge,
  Accessibility,
  ShieldCheck,
  Search,
  Code2,
  FileText,
  FileJson,
  FileCode2,
  Printer,
  Camera,
  ChartNoAxesColumn,
  ListChecks,
  ChevronDown,
  RefreshCw,
  Download,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  Globe,
  CalendarDays,
  Timer,
  ExternalLink,
} from "lucide-react";
import {
  categories,
  scoreKeys,
  type AuditReport,
  type Finding,
} from "@/types/audit";
import { Picker } from "./Picker";
import { download } from "@/lib/export";

import { summarize, comparisonNote } from "@/lib/summary";
function ScoreRing({ score }: { score?: number }) {
  return (
    <div className="gauge">
      <svg viewBox="0 0 100 100" aria-hidden>
        <circle className="track" cx="50" cy="50" r="45" />
        <circle
          cx="50"
          cy="50"
          r="45"
          pathLength="100"
          strokeDasharray={(score ?? 0) + " 100"}
        />
      </svg>
      <strong>{score ?? "-"}</strong>
    </div>
  );
}

function ScoreOverview({ scores }: { scores: AuditReport["lighthouse"] }) {
  const overall = summarize(scores);
  const Icon =
    overall?.priority === "immediate"
      ? AlertTriangle
      : overall?.priority === "planned"
        ? Gauge
        : CheckCircle2;
  return (
    <section className="panel scorePanel">
      {overall ? (
        <div className="overall">
          <div className="average">
            <ScoreRing score={overall.average} />
            <div>
              <h2>Overall score</h2>
              <span>Average of 4 categories</span>
            </div>
          </div>
          <div className={"advice " + overall.priority}>
            <Icon size={19} />
            <div>
              <b>{overall.recommendation}</b>
              <p>{overall.reason}</p>
            </div>
          </div>
        </div>
      ) : (
        <p className="missingScore">
          An overall score requires all four Lighthouse categories.
        </p>
      )}
      <Scores scores={scores} />
      <details className="comparison">
        <summary>
          <Info size={16} />
          Why can scores vary between scans?
          <ChevronDown size={16} />
        </summary>
        <p>{comparisonNote}</p>
      </details>
    </section>
  );
}
export function Scores({ scores }: { scores: AuditReport["lighthouse"] }) {
  return (
    <div className="scores">
      {scoreKeys.map((key) => {
        const score = scores[key];
        const tone =
          score == null
            ? "none"
            : score >= 90
              ? "good"
              : score >= 50
                ? "medium"
                : "bad";
        return (
          <div key={key} className={tone}>
            <ScoreRing score={score} />{" "}
            <div className="scoreCaption">
              {categories[key]}
              <small>
                {score == null
                  ? "Unavailable"
                  : score >= 90
                    ? "Good"
                    : score >= 50
                      ? "Needs work"
                      : "Poor"}
              </small>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const states = { issue: "Issue", review: "Review", pass: "Passed" };
export function Checks({
  checks,
  preview = false,
}: {
  checks: Finding[];
  preview?: boolean;
}) {
  const [filter, set] = useState("all");
  const [group, choose] = useState("all");
  const subset = checks.filter((c) => group === "all" || c.category === group);
  const rows = subset.filter((c) => filter === "all" || filter === c.status);
  return (
    <div className="findings">
      <div className="line">
        <h2>{preview ? "Priority fixes" : "Audit checks"}</h2>
        {!preview && (
          <Picker
            label="Filter by category"
            value={group}
            items={[
              ["all", "All categories", Layers3],
              ["performance", "Performance", Gauge],
              ["accessibility", "Accessibility", Accessibility],
              ["bestPractices", "Best Practices", ShieldCheck],
              ["seo", "SEO", Search],
              ["technical", "Technical", Code2],
              ["content", "Content", FileText],
            ]}
            onChoose={(key) => {
              choose(key);
              set("all");
            }}
          />
        )}
      </div>
      {!preview && (
        <div className="filters">
          {Object.entries({ all: "All", ...states }).map(([k, v]) => (
            <button key={k} aria-pressed={filter === k} onClick={() => set(k)}>
              {v}{" "}
              <span>
                {k === "all"
                  ? subset.length
                  : subset.filter((c) => c.status === k).length}
              </span>
            </button>
          ))}
        </div>
      )}
      {!rows.length && <p>No matching checks in this report.</p>}
      {rows.map((c) => (
        <details key={c.id}>
          <summary>
            <span className={c.status}>
              {c.status === "pass" ? (
                <CheckCircle2 />
              ) : c.status === "issue" ? (
                <AlertCircle />
              ) : (
                <AlertTriangle />
              )}
              <span>{states[c.status]}</span>
            </span>
            <b>{c.title}</b>
            <small>{categories[c.category]}</small>
            <ChevronDown size={17} />
          </summary>
          <div className="explain">
            {c.evidence.map((s, i) => (
              <code key={i}>{s}</code>
            ))}
            <h4>Why it matters</h4>
            <p>{c.why}</p>
            {c.status !== "pass" && (
              <>
                <h4>How to fix it</h4>
                <p>{c.fix}</p>
              </>
            )}
            {c.link && (
              <a href={c.link} target="_blank" rel="noreferrer">
                Read the audit guide ↗
              </a>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

function ReportInfo({ report: r }: { report: AuditReport }) {
  const site = new URL(r.finalUrl || r.url);
  const date = new Date(r.scannedAt);
  const stamp =
    date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    }) +
    " · " +
    date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const status = r.statusCode;
  return (
    <div className="reportInfo">
      <h1>
        <a href={site.href} rel="noreferrer" target="_blank" title={site.href}>
          <span>{site.host}</span>
          <ExternalLink size={16} />
        </a>
        {status != null && (
          <span
            className={
              "httpBadge " + (status >= 200 && status < 300 ? "good" : "review")
            }
          >
            HTTP {status}
          </span>
        )}
      </h1>
      {site.pathname !== "/" && (
        <div className="reportPath" title={site.pathname}>
          {site.pathname}
        </div>
      )}
      <div className="runMeta">
        <span>
          {r.device === "mobile" ? <Smartphone /> : <Monitor />}
          {r.device === "mobile" ? "Mobile" : "Desktop"}
        </span>
        <span>
          <Timer />
          {(r.scanDuration / 1000).toFixed(1)} s
        </span>
        <time dateTime={r.scannedAt} title={date.toString()}>
          <CalendarDays />
          {stamp}
        </time>
      </div>
    </div>
  );
}
export function ResultsDashboard({
  report: r,
  onRetry,
  sample = false,
}: {
  report: AuditReport;
  onRetry?: () => void;
  sample?: boolean;
}) {
  const [size, setSize] = useState(
    r.screenshots[r.device]
      ? r.device
      : r.device === "mobile"
        ? "desktop"
        : "mobile",
  );
  const [search, changeSearch] = useState("");
  const limited = r.source === "limited";
  return (
    <main className="report workspace">
      <div className="line reportHead">
        {sample ? (
          <div>
            <small>Illustrative sample report</small>
            <h1>
              <Globe />
              {new URL(r.url).hostname}
            </h1>
          </div>
        ) : (
          <ReportInfo report={r} />
        )}
        <div className="actions">
          {onRetry && (
            <button onClick={onRetry}>
              <RefreshCw size={16} />
              Rescan
            </button>
          )}
          <Picker
            label="Export"
            action={Download}
            items={[
              ["JSON", "JSON", FileJson],
              ["Markdown", "Markdown", FileText],
              ["HTML", "HTML", FileCode2],
              ["Print / PDF", "Print or PDF", Printer],
            ]}
            onChoose={(key) => download(r, key, sample)}
          />
          <a className="primary" href="/">
            New audit <ArrowRight size={16} />
          </a>
        </div>
      </div>
      {sample && (
        <p>
          These examples show how to read a report. They are fictional and do
          not describe the live site.
        </p>
      )}

      {!!r.warnings.length && (
        <aside
          className={
            limited || !Object.keys(r.lighthouse).length ? "" : "auditInfo"
          }
        >
          <strong>
            <Info size={18} />
            {limited
              ? "Limited data available"
              : r.source === "html"
                ? "HTML-only audit"
                : "Audit notes"}
          </strong>
          {r.warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </aside>
      )}
      {!limited && (
        <>
          {!!Object.keys(r.lighthouse).length && (
            <ScoreOverview scores={r.lighthouse} />
          )}
          <div className="deskGrid">
            <div className="mainLane">
              {!!r.metrics.length && (
                <section className="panel box">
                  <h2>
                    <ChartNoAxesColumn /> Lab measurements
                  </h2>
                  <p>
                    A single simulated visit. Interaction to Next Paint requires
                    real user interactions.
                  </p>
                  <div className="metrics">
                    {r.metrics.map((m) => (
                      <details key={m.name}>
                        <summary>
                          {m.name}
                          <strong
                            className={m.value <= m.goal ? "good" : "medium"}
                          >
                            {m.unit
                              ? Math.round(m.value)
                              : Number(m.value.toFixed(3))}{" "}
                            {m.unit}
                          </strong>
                          <span className="meter">
                            <i
                              style={{
                                width:
                                  Math.min(
                                    100,
                                    (100 * m.value) / (m.goal * 2),
                                  ) + "%",
                                background:
                                  m.value <= m.goal ? "#15ac7c" : "#f5a427",
                              }}
                            />
                          </span>
                          Target ≤ {m.goal} {m.unit} <ChevronDown size={14} />
                        </summary>
                        <p>{m.fix}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}
              <section className="panel">
                <div className="checkSearch">
                  <Search size={16} />
                  <input
                    type="search"
                    aria-label="Search checks"
                    placeholder="Search checks or affected elements"
                    value={search}
                    onChange={(e) => changeSearch(e.target.value)}
                  />
                </div>
                <Checks
                  checks={r.checks.filter((c) =>
                    [c.title, ...c.evidence]
                      .join(" ")
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                  )}
                />
              </section>
            </div>
            <div className="sideLane">
              <section className="panel box snapshot">
                <h2>
                  <ListChecks />
                  Check summary
                </h2>
                <strong>
                  {r.checks.length} <small>checks evaluated</small>
                </strong>
                <div className="breakdown">
                  {(["issue", "review", "pass"] as const).map((k) => (
                    <i
                      key={k}
                      className={k}
                      style={{
                        flex: r.checks.filter((c) => c.status === k).length,
                      }}
                    />
                  ))}
                </div>
                <div className="legend">
                  {(["issue", "review", "pass"] as const).map((k) => (
                    <span key={k} className={k}>
                      {states[k]}{" "}
                      <b>{r.checks.filter((c) => c.status === k).length}</b>
                    </span>
                  ))}
                </div>
              </section>
              {r.meta && (
                <section className="panel box">
                  <h2>
                    <FileText /> Page details
                  </h2>
                  <dl>
                    {Object.entries({
                      Title: r.meta.title,
                      Description: r.meta.description,
                      "First H1": r.meta.h1,
                      "Approximate words": r.meta.wordCount,
                      "HTML bytes": r.meta.bytes,
                    }).map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v === "" ? "Not found" : v}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
              {r.screenshots[size] && (
                <section className="panel box">
                  <div className="line">
                    <h2>
                      <Camera /> Preview
                    </h2>
                    <div className="filters">
                      {(["desktop", "mobile"] as const).map(
                        (s) =>
                          r.screenshots[s] && (
                            <button
                              key={s}
                              aria-pressed={size === s}
                              onClick={() => setSize(s)}
                            >
                              {s === "desktop" ? (
                                <Monitor size={15} />
                              ) : (
                                <Smartphone size={15} />
                              )}
                              {s}
                            </button>
                          ),
                      )}
                    </div>
                  </div>
                  <img
                    className="shot"
                    alt={size + " viewport"}
                    src={r.screenshots[size]}
                  />
                </section>
              )}
            </div>
          </div>
        </>
      )}
    </main>
  );
}
