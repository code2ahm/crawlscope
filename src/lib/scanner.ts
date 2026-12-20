import { existsSync } from "node:fs";
import type { Browser, Page } from "puppeteer-core";
import type { AuditReport, Device } from "../types/audit";
import { inspect, limitation, readLighthouse } from "./analyze";
import { browserProxy, fetchDocument, publicAddress, target } from "./network";

export function bounded<T>(work: Promise<T>, ms: number, signal: AbortSignal) {
  return new Promise<T>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
      reject(Error("Deadline"));
    };
    const timer = setTimeout(stop, Math.max(ms, 1));
    signal.addEventListener("abort", stop, { once: true });
    if (signal.aborted) stop();
    work.then(resolve, reject).finally(() => {
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
    });
  });
}

async function launch(signal: AbortSignal) {
  const proxy = await browserProxy(signal);
  const { default: puppeteer } = await import("puppeteer-core");
  let executablePath = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((p) => p && existsSync(p));
  let args: string[] = [];
  if (!executablePath && process.platform === "linux") {
    const { default: chromium } = await import("@sparticuz/chromium");
    executablePath = await chromium.executablePath();
    args = chromium.args.filter(
      (a) =>
        !a.startsWith("--disable-web-security") &&
        !a.startsWith("--ignore-certificate-errors"),
    );
  }
  if (!executablePath) throw Error("Chrome unavailable");
  signal.throwIfAborted();
  const startBrowser = (flags: string[]) =>
    puppeteer.launch({
      executablePath,
      headless: true,
      pipe: true,
      timeout: 9000,
      args: [
        ...flags,
        "--proxy-server=" + proxy,
        "--proxy-bypass-list=<-loopback>",
        "--disable-quic",
        "--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
      ],
    });
  // Prefer separate renderer processes so expensive rendering and trace
  // capture do not share a process. Some Lambda hosts require single-process.
  if (!args.includes("--single-process")) return startBrowser(args);
  const isolated = args.filter(
    (flag) => flag !== "--single-process" && flag !== "--in-process-gpu",
  );
  try {
    return await startBrowser(isolated);
  } catch {
    signal.throwIfAborted();
    return startBrowser(args);
  }
}

async function capture(page: Page) {
  const html = await page.content();
  if (html.length > 4000000) throw Error("Document too large");
  return html;
}

export function limitedReport(
  report: AuditReport,
  status: number,
  reason: string,
): AuditReport {
  const { url, device, scannedAt, scanDuration } = report;
  return {
    url,
    device,
    scannedAt,
    scanDuration,
    source: "limited",
    warnings: [reason],
    lighthouse: {},
    metrics: [],
    checks: [],
    screenshots: {},
    statusCode: status || undefined,
  };
}

export function retryDestination(
  error: unknown,
  address: string,
  status: number,
  html: string,
  elapsed: number,
) {
  if (
    !(error instanceof Error) ||
    !/^(NO_FCP|NO_LCP|NO_LCP_ALL_FRAMES|PAGE_HUNG|PROTOCOL_TIMEOUT)$/.test(
      error.message,
    ) ||
    elapsed > 50000 ||
    status < 200 ||
    status >= 300 ||
    limitation(html, status)
  )
    return;
  return target(address);
}

export async function scanWebsite(
  url: URL,
  device: Device,
  stage: (name: string) => void,
  request: AbortSignal,
) {
  const start = Date.now();
  const control = new AbortController();
  const signal = AbortSignal.any([request, control.signal]);
  const report: AuditReport = {
    url: url.href,
    device,
    source: "limited",
    scannedAt: new Date().toISOString(),
    scanDuration: 0,
    warnings: [],
    lighthouse: {},
    metrics: [],
    checks: [],
    screenshots: {},
  };
  let browser: Browser | undefined;
  let status = 0,
    html = "",
    finalUrl = url.href;
  const wait = <T>(promise: Promise<T>, ms: number) =>
    bounded(promise, Math.min(start + 102000 - Date.now(), ms), signal);
  function limited(reason: string): AuditReport {
    return limitedReport(report, status, reason);
  }
  async function run() {
    stage("Checking the website address");
    await wait(publicAddress(url), 5000);
    stage("Starting the browser");
    try {
      const launching = launch(signal);
      launching.then(
        (instance) => {
          if (signal.aborted)
            void instance.close().catch(() => instance.process()?.kill());
          else browser = instance;
        },
        () => {},
      );
      browser = await wait(launching, 12000);
      let page = await wait(browser.newPage(), 3000);
      let contentType = "",
        challenged = false,
        navigating = true,
        measuring = true;
      function observe(tab: Page) {
        tab.on("response", (response) => {
          if (tab !== page || signal.aborted) return;
          if (
            response.request().isNavigationRequest() &&
            response.frame() === page.mainFrame() &&
            response.status() >= 200 &&
            !(response.status() >= 300 && response.status() < 400)
          ) {
            if (navigating) {
              stage("Loading the target page");
              navigating = false;
            }
            challenged ||= response.headers()["cf-mitigated"] === "challenge";
            status = response.status();
            contentType = response.headers()["content-type"] || "";
          }
        });
      }
      observe(page);
      stage("Preparing Lighthouse");
      try {
        const lh = await wait(import("lighthouse"), 15000);
        page.on("domcontentloaded", () => {
          if (!signal.aborted && !navigating && measuring) {
            stage("Running Lighthouse checks");
            measuring = false;
          }
        });
        let analyzed = false;
        page.on("load", () => {
          if (
            !signal.aborted &&
            !analyzed &&
            !measuring &&
            !navigating &&
            !html &&
            !report.warnings.length
          ) {
            analyzed = true;
            stage("Analyzing the page in Lighthouse");
          }
        });
        const measure = async (address: string, retry = false) => {
          const result = await wait(
            lh.default(
              address,
              {
                output: "json",
                logLevel: "error",
                disableFullPageScreenshot: true,
                onlyCategories: [
                  "performance",
                  "accessibility",
                  "best-practices",
                  "seo",
                ],
                maxWaitForLoad: 30000,
                maxWaitForFcp: retry ? 27000 : 18000,
                locale: "en-US",
              },
              device === "desktop" ? lh.desktopConfig : undefined,
              page,
            ),
            Math.min(78000, start + 87000 - Date.now()),
          );
          if (!result) throw Error("Missing result");
          if (result.lhr.runtimeError)
            throw Error(result.lhr.runtimeError.code);
          return result.lhr;
        };
        let lhr;
        try {
          lhr = await measure(url.href);
        } catch (error) {
          signal.throwIfAborted();
          if (
            challenged ||
            !status ||
            status >= 400 ||
            !page.url().startsWith("http") ||
            (error instanceof Error && error.message === "Deadline")
          )
            throw error;
          const first = await wait(capture(page), 2300);
          const destination = retryDestination(
            error,
            page.url(),
            status,
            first,
            Date.now() - start,
          );
          if (!destination) throw error;
          stage("Retrying page analysis in a fresh tab");
          const previous = page;
          page = await wait(browser.newPage(), 3500);
          status = 0;
          contentType = "";
          observe(page);
          void previous.close().catch(() => {});
          lhr = await measure(destination.href, true);
          report.warnings.push(
            "Chrome missed the first render. Lighthouse completed a fresh measurement at " +
              destination.href,
          );
        }
        readLighthouse(report, lhr);
      } catch (error) {
        report.lighthouse = {};
        report.metrics = [];
        report.checks = [];
        console.warn(
          "Lighthouse unavailable",
          error instanceof Error ? error.message.slice(0, 180) : "unknown",
        );
        report.warnings.push(
          error instanceof Error && error.message === "NO_FCP"
            ? "Chrome did not observe visible content before the paint deadline. The checks below use the available page structure. Try opening the final URL in a fresh browser to check for a stalled loading screen."
            : error instanceof Error && error.message === "Deadline"
              ? "The browser exceeded the Lighthouse time budget. Check for slow or stalled resources in the Network panel. Only available page checks are shown."
              : "Lighthouse could not finish. The checks below use the rendered page. Scores and lab measurements were omitted.",
        );
      }
      signal.throwIfAborted();
      measuring = false;
      if (challenged)
        return limited(
          "The site requested human verification. Page content, scores and previews are unavailable.",
        );
      stage("Checking the rendered page");
      if (!status || !page.url().startsWith("http")) {
        await wait(
          page.goto(url.href, { waitUntil: "domcontentloaded", timeout: 6500 }),
          7000,
        );
      }
      finalUrl = target(page.url()).href;
      if (!status) throw Error("No response");
      if (challenged)
        return limited(
          "The site requested human verification. Page content, scores and previews are unavailable.",
        );
      if (contentType && !contentType.includes("html"))
        return limited(limitation("", status) || "Expected HTML.");
      html = await wait(capture(page), 3000);
      const reason = limitation(html, status);
      if (reason) return limited(reason);
      report.source = "browser";
      stage("Capturing page previews");
      for (const size of [
        device,
        device === "mobile" ? "desktop" : "mobile",
      ] as Device[]) {
        if (Date.now() - start > 95500 || signal.aborted) break;
        try {
          const mobile = size === "mobile";
          await wait(
            page.setViewport({
              width: mobile ? 390 : 1350,
              height: mobile ? 844 : 850,
              deviceScaleFactor: 1,
            }),
            2400,
          );
          const shot = await wait(
            page.screenshot({ type: "jpeg", quality: 62 }),
            4000,
          );
          const current = await wait(capture(page), 2000);
          const block = challenged
            ? "The site requested human verification. Page content, scores and previews are unavailable."
            : limitation(current, status);
          if (block) return limited(block);
          if (page.url() === finalUrl)
            report.screenshots[size] =
              "data:image/jpeg;base64," + Buffer.from(shot).toString("base64");
        } catch {
          break;
        }
      }
    } catch (error) {
      signal.throwIfAborted();
      console.warn(
        "Browser unavailable",
        error instanceof Error ? error.message.slice(0, 180) : "unknown",
      );
      if ([401, 403, 429, 451].includes(status))
        return limited(limitation("", status)!);
      stage("Retrieving the page HTML");
      const response = await wait(fetchDocument(url, signal), 8500);
      status = response.status;
      html = response.html;
      finalUrl = response.url;
      const reason = limitation(html, status);
      if (reason) return limited(reason);
      report.source = "html";
      report.lighthouse = {};
      report.metrics = [];
      report.checks = [];
      report.screenshots = {};
      report.warnings = [
        "Only the original HTML was available. JavaScript changes, Lighthouse scores, timings and screenshots could not be verified.",
      ];
    }
    signal.throwIfAborted();
    stage("Analyzing findings");
    report.finalUrl = finalUrl;
    report.statusCode = status;
    inspect(report, html);
    report.checks.sort(
      (a, b) =>
        ["issue", "review", "pass"].indexOf(a.status) -
        ["issue", "review", "pass"].indexOf(b.status),
    );
    if (
      report.source === "browser" &&
      Object.keys(report.lighthouse).length < 4 &&
      !report.warnings.length
    )
      report.warnings.push("Some Lighthouse categories could not be measured.");
    return report;
  }
  try {
    const result = await bounded(run(), 104000, signal);
    result.scanDuration = Date.now() - start;
    return result;
  } finally {
    control.abort();
    if (browser) void browser.close().catch(() => browser?.process()?.kill());
  }
}
