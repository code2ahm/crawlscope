import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "/sample",
  "Sample website audit report",
  "Explore an interactive example report with an overall score, four Lighthouse categories, lab measurements and fixes for common website issues.",
);
import { sample } from "@/components/Sample";
import { ResultsDashboard } from "@/components/ResultsDashboard";
export default function Page() {
  return <ResultsDashboard report={sample} sample />;
}
