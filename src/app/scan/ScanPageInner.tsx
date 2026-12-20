"use client";
import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import { ScanLoader } from "@/components/ScanLoader";
import type { AuditReport, ScanEvent } from "@/types/audit";

export function ScanPageInner() {
  const params = useSearchParams();
  const url = params.get("url") || "";
  const device = params.get("device") || "desktop";
  const [attempt, retry] = useState(0);
  const [report, show] = useState<AuditReport>();
  const [stages, update] = useState<string[]>([]);
  const [error, fail] = useState("");
  const [elapsed, tick] = useState(0);
  useEffect(() => {
    show(undefined);
    fail("");
    update([]);
    tick(0);
    const controller = new AbortController();
    const start = Date.now();
    const timer = setInterval(
      () => tick(Math.floor((Date.now() - start) / 1000)),
      1000,
    );
    const timeout = setTimeout(() => {
      controller.abort();
      fail("The connection timed out. Try another scan.");
    }, 125000);
    async function run() {
      try {
        const res = await fetch("/api/scan", {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/x-ndjson",
          },
          body: JSON.stringify({ url, device }),
        });
        if (!res.ok) {
          const data = await res.json();
          fail(data.error || "The scanner is unavailable. Try again.");
          return;
        }
        const reader = res
          .body!.pipeThrough(new TextDecoderStream())
          .getReader();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (controller.signal.aborted) return;
          if (done) throw Error();
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop()!;
          for (const line of lines) {
            const event: ScanEvent = JSON.parse(line);
            if ("stage" in event)
              update((current) =>
                current.includes(event.stage)
                  ? current
                  : [...current, event.stage],
              );
            else {
              if (event.success) show(event.report);
              else fail(event.error);
              return;
            }
          }
        }
      } catch {
        if (!controller.signal.aborted)
          fail(
            "The connection ended before a report arrived. Check your network and retry.",
          );
      } finally {
        clearTimeout(timeout);
        clearInterval(timer);
      }
    }
    const launch = setTimeout(run, 0);
    return () => {
      controller.abort();
      clearTimeout(launch);
      clearTimeout(timeout);
      clearInterval(timer);
    };
  }, [attempt, device, url]);
  function restart() {
    show(undefined);
    update([]);
    fail("");
    tick(0);
    retry((n) => n + 1);
    window.scrollTo(0, 0);
  }
  if (report) return <ResultsDashboard report={report} onRetry={restart} />;
  return <ScanLoader {...{ stages, url, device, error, elapsed, restart }} />;
}
