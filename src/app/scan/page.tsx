import { Suspense } from "react";
import { ScanPageInner } from "./ScanPageInner";
export const metadata = { title: "Website audit", robots: { index: false } };
export default function Page() {
  return (
    <Suspense fallback={<main className="wrap article">Opening audit…</main>}>
      <ScanPageInner />
    </Suspense>
  );
}
