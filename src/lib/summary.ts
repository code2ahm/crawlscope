import { categories, scoreKeys, type AuditReport } from "../types/audit";

export const comparisonNote =
  "Each scan captures one visit. Server response time, network traffic, device load and third-party scripts can affect the results. For a fair comparison, scan the same URL three times with the same device profile and compare the median for each metric.";

export function summarize(scores: AuditReport["lighthouse"]) {
  const measured = scoreKeys.flatMap((key) => {
    const value = scores[key];
    return value != null && Number.isFinite(value) && value >= 0 && value <= 100
      ? [{ key, value }]
      : [];
  });
  if (measured.length !== scoreKeys.length) return null;
  const average = Math.round(
    measured.reduce((sum, c) => sum + c.value, 0) / measured.length,
  );
  const lowest = measured.reduce((a, b) => (a.value <= b.value ? a : b));
  const urgent = measured.filter((c) => c.value < 50);
  const priority = urgent.length
    ? "immediate"
    : lowest.value < 90
      ? "planned"
      : "monitor";
  const recommendation =
    priority === "immediate"
      ? "Prioritize fixes now"
      : priority === "planned"
        ? "Plan improvements"
        : "No immediate changes indicated";
  const reason =
    priority === "immediate"
      ? "Review categories below 50 first. Start with " +
        categories[lowest.key] +
        " (" +
        lowest.value +
        "/100)."
      : priority === "planned"
        ? "No category scored below 50. Start with " +
          categories[lowest.key] +
          " (" +
          lowest.value +
          "/100) in your next update."
        : "All four categories scored at least 90. Review individual issues and monitor future scans.";
  return { average, priority, recommendation, reason };
}
