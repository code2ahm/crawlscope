import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
const base = process.env.BASE_URL || "http://127.0.0.1:4188";
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage();
  async function verifyMetadata(path) {
    const tags = await page.evaluate(() => ({
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      og: document.querySelector('meta[property="og:image"]')?.content,
      twitter: document.querySelector('meta[name="twitter:image"]')?.content,
      description: document.querySelector('meta[name="description"]')?.content,
    }));
    assert.equal(
      tags.canonical,
      new URL(path, "https://crawlscope.vercel.app").href,
    );
    assert.equal(tags.og, "https://crawlscope.vercel.app/preview1.png");
    assert.equal(tags.twitter, tags.og);
    assert.ok(tags.description?.length > 60);
  }
  page.on("pageerror", (e) => console.log("Page error", e.message));
  for (const width of [1440, 390]) {
    await page.setViewport({ width, height: 950 });
    await page.goto(base, { waitUntil: "networkidle0" });
    await verifyMetadata("/");
    await page.screenshot({ path: ".cache/home" + width + ".png" });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  }
  for (const path of ["features", "docs", "privacy", "api-page", "sample"]) {
    await page.goto(base + "/" + path, { waitUntil: "networkidle0" });
    await verifyMetadata("/" + path);
    for (const width of [1440, 390]) {
      await page.setViewport({ width, height: 950 });
      if (path === "sample") {
        await page.click(".actions [aria-haspopup=dialog]");
        await page.waitForSelector("dialog[open]");
        await page.$eval("dialog", async (node) => {
          await Promise.all(node.getAnimations().map((a) => a.finished));
        });
        assert.equal(await page.$$eval("dialog li", (els) => els.length), 4);
        assert.equal(
          await page.$$eval(
            "dialog a,dialog [role=menuitem]",
            (els) => els.length,
          ),
          0,
        );
        await page.screenshot({ path: ".cache/premium" + width + ".png" });
        await page.keyboard.press("Escape");
        await page.waitForSelector("dialog", { hidden: true });
      }
      if (path === "sample" && width === 1440) {
        const center = await page.$eval(".average", (el) => {
          const rect = el.getBoundingClientRect();
          return rect.left + rect.width / 2;
        });
        assert.ok(Math.abs(center - width / 2) < 2);
      }
      await page.screenshot({ path: ".cache/" + path + width + ".png" });
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
        path,
      );
    }
  }
  await page.goto(base + "/sample", { waitUntil: "networkidle0" });
  assert.equal(
    await page.$eval(".average strong", (node) => node.textContent),
    "94",
  );
  await page.click(".comparison summary");
  await page.$eval(".comparison", async (node) => {
    await Promise.all(
      node.getAnimations({ subtree: true }).map((a) => a.finished),
    );
  });
  await page.waitForSelector(".comparison[open]");
  await page.click(".comparison summary");
  await page.$eval(".comparison", async (node) => {
    await Promise.all(
      node.getAnimations({ subtree: true }).map((a) => a.finished),
    );
  });
  await page.waitForSelector(".comparison:not([open])");
  await page.click(".findings summary");
  assert.ok(await page.$(".findings details[open]"));
  await page.click(".findings .filters button:last-child");
  await page.waitForSelector(".findings .pass");
  await page.goto(base, { waitUntil: "networkidle0" });
  await page.click("form .picker");
  await page.waitForSelector("[role=menuitem]");
  assert.equal(
    await page.$eval(".popup", (node) => getComputedStyle(node).animationName),
    "slideIn",
  );
  await page.$eval(".popup", async (node) => {
    await Promise.all(node.getAnimations().map((a) => a.finished));
  });
  await page.click("[role=menuitem]:last-child");
  await page.waitForSelector(".popup", { hidden: true });
  await page.waitForFunction(() =>
    document.querySelector("form .picker")?.textContent.includes("Mobile"),
  );
  await page.type("input", "example.com");
  await page.click("form button.primary");
  await page.waitForSelector(".waiting");
  await page.waitForSelector(".waiting .step:nth-child(2).present", {
    timeout: 20000,
  });
  console.log(
    "Active stages",
    await page.$$eval(".step", (items) => items.map((item) => item.innerText)),
  );
  assert.equal(
    await page.$eval(".address span", (node) => node.textContent),
    "example.com",
  );
  await page.screenshot({ path: ".cache/live.png" });
  await page.waitForSelector(".report, [role=alert]", { timeout: 130000 });
  await page.screenshot({ path: ".cache/report.png" });
  assert.equal(
    await page.$eval(".httpBadge", (el) => el.textContent),
    "HTTP 200",
  );
  for (const width of [320, 375, 390, 1440]) {
    await page.setViewport({ width, height: 900 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    assert.ok(
      await page.$eval(
        ".runMeta time",
        (el) =>
          el.getClientRects().length === 1 &&
          el.scrollWidth <= el.clientWidth + 1,
      ),
    );
  }
  await page.setViewport({ width: 390, height: 950 });
  const observed = await page.$$eval(".scores strong", (nodes) =>
    nodes.map((node) => Number(node.textContent)),
  );
  assert.equal(
    await page.$eval(".average strong", (node) => Number(node.textContent)),
    Math.round(observed.reduce((a, b) => a + b, 0) / 4),
  );
  console.log(
    (await page.evaluate(() => document.body.innerText)).slice(0, 700),
  );
  assert.equal(
    await page.$$eval(
      ".scores strong",
      (els) => els.filter((el) => el.innerText !== "-").length,
    ),
    4,
  );
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await page.click(".actions [aria-haspopup=dialog]");
  await page.waitForSelector("dialog[open]");
  assert.match(
    await page.$eval("dialog", (el) => el.textContent),
    /Coming soon/i,
  );
  await page.click("dialog .primary");
  await page.waitForSelector("dialog", { hidden: true });
  await page.setRequestInterception(true);
  page.on("request", async (req) => {
    if (!req.url().endsWith("/api/scan")) return req.continue();
    await req.respond({
      status: 200,
      contentType: "application/x-ndjson",
      body:
        JSON.stringify({
          success: true,
          report: {
            source: "limited",
            url: "https://example.com/",
            device: "desktop",
            statusCode: 403,
            scannedAt: new Date().toISOString(),
            scanDuration: 450,
            warnings: ["Human verification required"],
            metrics: [],
            checks: [],
            lighthouse: {},
            screenshots: {},
          },
        }) + "\n",
    });
  });
  await page.click(".actions button");
  await page.waitForSelector("aside");
  assert.match(
    await page.$eval("aside", (el) => el.innerText),
    /Limited data available/,
  );
  assert.equal(await page.$(".scores, .shot, .findings, .average"), null);
  console.log("Limited report rendered without screenshots or scores");
} finally {
  await browser.close();
}
