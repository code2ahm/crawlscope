import test from "node:test";
import assert from "node:assert/strict";
import { inspect, limitation, readLighthouse } from "../src/lib/analyze";
import { target, publicAddress } from "../src/lib/network";
import type { AuditReport } from "../src/types/audit";
function empty(): AuditReport {
  return {
    source: "browser",
    device: "desktop",
    url: "https://example.com/",
    scannedAt: "",
    scanDuration: 0,
    lighthouse: {},
    warnings: [],
    screenshots: {},
    checks: [],
    metrics: [],
  };
}
test("challenge walls, including HTTP 200", () => {
  for (const html of [
    "<title>Just a moment...</title>",
    "<main>Verify you are human</main>",
    '<form id="challenge-form"></form>',
    "<h1>Vercel Security Checkpoint</h1>",
    "<title>Attention Required! | Cloudflare</title>",
  ])
    assert.match(limitation(html, 200)!, /verification/);
  for (const status of [403, 401, 429, 500, 404])
    assert.ok(limitation("Denied", status));
});
test("ordinary content with a CAPTCHA library can be checked", () => {
  assert.equal(
    limitation('<script src="/recaptcha.js"></script><h1>Contact us</h1>', 200),
    undefined,
  );
});
test("source-only findings include concrete examples and skip unavailable metrics", () => {
  const r = empty();
  inspect(
    r,
    '<h1>Title</h1><h3>Jump</h3><img src="hero.png"><img alt="" src="art.jpg">',
  );
  assert.equal(
    r.checks.find((c) => c.id === "image-alt")?.evidence[0],
    "1 of 2 missing attributes. hero.png",
  );
  assert.match(
    r.checks.find((c) => c.id === "heading-order")!.evidence[0],
    /H1 → H3/,
  );
  assert.deepEqual(r.metrics, []);
  assert.deepEqual(r.lighthouse, {});
  assert.ok(r.checks.every((c) => c.fix && c.why));
});
test("zero is a result, missing data stays missing, TBT is not INP", () => {
  const r = empty();
  readLighthouse(r, {
    categories: {
      performance: { score: 0, auditRefs: [] },
      seo: { score: null, auditRefs: [] },
    },
    audits: { "total-blocking-time": { numericValue: 0 } },
  } as unknown as import("lighthouse").Result);
  assert.deepEqual(r.lighthouse, { performance: 0 });
  assert.deepEqual(
    r.metrics.map((m) => [m.name, m.value]),
    [["Total Blocking Time", 0]],
  );
  assert.throws(() =>
    readLighthouse(r, {
      runtimeError: { code: "NO_FCP" },
    } as import("lighthouse").Result),
  );
});
test("URL normalization and local address rejection", async () => {
  assert.equal(
    target("example.com/path#part").href,
    "https://example.com/path",
  );
  for (const s of [
    "ftp://example.com",
    "http://localhost",
    "http://a:b@example.com",
    "http://example.com:3000",
    "data:text/plain,abc",
  ])
    assert.throws(() => target(s));
  for (const s of [
    "http://127.0.0.1",
    "http://169.254.169.254",
    "http://10.0.0.1",
  ])
    await assert.rejects(publicAddress(target(s)));
});

import { bounded, limitedReport } from "../src/lib/scanner";
test("a late challenge removes all collected content from the payload", () => {
  const report = empty();
  inspect(report, "<h1>secret</h1>");
  report.lighthouse = { performance: 98 };
  report.finalUrl = "https://example.com/secret";
  report.screenshots = { mobile: "secret", desktop: "secret" };
  const limited = limitedReport(report, 403, "Verification required");
  assert.doesNotMatch(JSON.stringify(limited), /secret/);
  assert.equal(limited.statusCode, 403);
  assert.deepEqual(limited.lighthouse, {});
  assert.deepEqual(limited.checks, []);
  assert.equal(limited.source, "limited");
});
test("stalled work and cancelled scans settle without a completed report", async () => {
  const pending = new Promise(() => {});
  await assert.rejects(
    bounded(pending, 10, new AbortController().signal),
    /Deadline/,
  );
  const control = new AbortController();
  const result = bounded(pending, 10000, control.signal);
  control.abort();
  await assert.rejects(result, /Deadline/);
});

import { retryDestination } from "../src/lib/scanner";
test("a missed paint can retry the resolved URL but never a challenge or an expired run", () => {
  const url = "https://www.devahm.xyz/";
  const paint = new Error("NO_FCP");
  const document = "<title>Portfolio</title><div id='root'></div>";
  assert.equal(retryDestination(paint, url, 200, document, 24000)?.href, url);
  assert.equal(
    retryDestination(paint, url, 200, "<title>Just a moment...</title>", 1000),
    undefined,
  );
  assert.equal(retryDestination(paint, url, 403, document, 1000), undefined);
  assert.equal(retryDestination(paint, url, 200, document, 60000), undefined);
  assert.equal(
    retryDestination(new Error("Deadline"), url, 200, document, 1000),
    undefined,
  );
});

import { summarize } from "../src/lib/summary";
test("overall averages the four categories and preserves a genuine zero", () => {
  const full = {
    performance: 86,
    accessibility: 96,
    bestPractices: 100,
    seo: 92,
  };
  assert.equal(summarize(full)?.average, 94);
  assert.equal(summarize(full)?.priority, "planned");
  assert.equal(summarize({ ...full, performance: 0 })?.average, 72);
  assert.equal(summarize({ ...full, performance: undefined }), null);
  assert.equal(summarize({}), null);
});
test("a weak category drives urgency even when the average is high", () => {
  const scores = {
    performance: 49,
    accessibility: 100,
    bestPractices: 100,
    seo: 100,
  };
  assert.equal(summarize(scores)?.priority, "immediate");
  assert.equal(summarize({ ...scores, performance: 50 })?.priority, "planned");
  assert.equal(summarize({ ...scores, performance: 90 })?.priority, "monitor");
});

test("missing Speed Index explains a withheld performance score without inventing a value", () => {
  const report = empty();
  readLighthouse(report, {
    categories: {
      performance: {
        score: null,
        auditRefs: [{ id: "speed-index", weight: 10 }],
      },
    },
    audits: { "speed-index": { score: null, scoreDisplayMode: "error" } },
  } as unknown as import("lighthouse").Result);
  assert.match(report.warnings[0], /Speed Index/);
  assert.equal(report.lighthouse.performance, undefined);
  assert.equal(summarize(report.lighthouse), null);
});
