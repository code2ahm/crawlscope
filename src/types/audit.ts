export const categories = {
  performance: "Performance",
  accessibility: "Accessibility",
  bestPractices: "Best Practices",
  seo: "SEO",
  technical: "Technical",
  content: "Content",
};
export type Category = keyof typeof categories;
export type Device = "mobile" | "desktop";
export type ScoreKey = Exclude<Category, "technical" | "content">;
export const scoreKeys: ScoreKey[] = [
  "performance",
  "accessibility",
  "bestPractices",
  "seo",
];
export type Finding = {
  id: string;
  category: Category;
  title: string;
  status: "pass" | "issue" | "review";
  evidence: string[];
  why: string;
  fix: string;
  link?: string;
};
export type Metric = {
  name: string;
  value: number;
  unit: string;
  goal: number;
  fix: string;
};
export interface AuditReport {
  url: string;
  finalUrl?: string;
  device: Device;
  scannedAt: string;
  scanDuration: number;
  statusCode?: number;
  source: "browser" | "html" | "limited";
  warnings: string[];
  lighthouse: Partial<Record<ScoreKey, number>>;
  metrics: Metric[];
  checks: Finding[];
  meta?: {
    title: string;
    description: string;
    h1: string;
    wordCount: number;
    bytes: number;
  };
  screenshots: Partial<Record<Device, string>>;
}
export type ScanEvent =
  | { stage: string }
  | { success: true; report: AuditReport }
  | { success: false; error: string };
