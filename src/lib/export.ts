import { categories, type AuditReport } from "../types/audit";
import { summarize, comparisonNote } from "./summary";
export function download(r: AuditReport, format: string, sample: boolean) {
  if (format === "Print / PDF") {
    const closed = Array.from(
      document.querySelectorAll<HTMLDetailsElement>("main details:not([open])"),
    );
    closed.forEach((d) => (d.open = true));
    window.print();
    closed.forEach((d) => (d.open = false));
    return;
  }
  const safe = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const overall = summarize(r.lighthouse);
  const lines = [
    "# CrawlScope " + (sample ? "(fictional sample) " : "") + r.url,
    r.scannedAt,
    r.device,
    r.source,
    r.statusCode ? "HTTP " + r.statusCode : "",
    r.finalUrl,
    ...r.warnings,
    ...(overall
      ? [
          "Overall score - " +
            overall.average +
            "/100 (equal average of four categories)",
          overall.recommendation,
          overall.reason,
          comparisonNote,
        ]
      : []),
    ...Object.entries(r.lighthouse).map(([k, v]) => k + " " + v + "/100"),
    ...r.metrics.map(
      (m) =>
        m.name +
        " " +
        m.value +
        " " +
        m.unit +
        " (target ≤ " +
        m.goal +
        " " +
        m.unit +
        ")",
    ),
    ...Object.entries(r.meta || {}).map(([k, v]) => k + " - " + v),
    ...r.checks.flatMap((c) => [
      "## " + categories[c.category] + " · " + c.status + " · " + c.title,
      ...c.evidence,
      c.why,
      c.status !== "pass" && c.fix,
      c.link,
    ]),
  ]
    .filter(Boolean)
    .join("\n\n");
  const html = format === "HTML",
    json = format === "JSON";
  const blob = new Blob(
    [
      json
        ? JSON.stringify(
            {
              ...r,
              sample,
              overall,
              comparisonNote: overall ? comparisonNote : undefined,
            },
            null,
            2,
          )
        : html
          ? '<meta charset=utf-8><title>CrawlScope</title><pre style="max-width:850px;margin:40px auto;font:16px/1.6 system-ui;white-space:pre-wrap;overflow-wrap:anywhere">' +
            safe(lines) +
            "</pre>"
          : safe(lines).replace(/([\[\]\\])/g, "\\$1"),
    ],
    { type: json ? "application/json" : html ? "text/html" : "text/markdown" },
  );
  const a = document.createElement("a");
  a.download =
    "crawlscope-" +
    new URL(r.url).hostname +
    (json ? ".json" : html ? ".html" : ".md");
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
