import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import puppeteer from "puppeteer-core";
mkdirSync(".cache", { recursive: true });
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const p = await browser.newPage();
  await p.setViewport({ width: 1536, height: 1024 });
  p.on("pageerror", (err) => console.log(err.message));
  await p.goto(process.env.BASE_URL || "http://127.0.0.1:4188", {
    waitUntil: "networkidle0",
  });
  await p.type("form input", process.env.AUDIT_HOST || "devahm.xyz");
  await p.click("form button.primary");
  await p.waitForSelector(".live .present:nth-child(2)", { timeout: 45000 });
  await p.screenshot({ path: ".cache/loaderDesk.png" });
  await p.waitForSelector(".workspace, [role=alert]", { timeout: 130000 });
  console.log((await p.evaluate(() => document.body.innerText)).slice(0, 900));
  console.log(await p.$$eval(".findings details", (rows) => rows.length));
  await p.screenshot({ path: ".cache/portfolio.png" });
  assert.equal(
    await p.$$eval(
      ".scores strong",
      (nodes) => nodes.filter((node) => node.innerText !== "-").length,
    ),
    4,
  );
  assert.ok(
    (await p.$$eval(".findings details", (nodes) => nodes.length)) > 20,
  );
  await p.click(".findings .picker");
  await p.waitForSelector("[role=menuitem]");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".findings .picker[data-state=closed]");
  await p.waitForSelector(".popup", { hidden: true });
  await p.click(".actions [aria-haspopup=dialog]");
  await p.waitForSelector("dialog[open]");
  assert.equal(
    await p.$eval("dialog a,dialog [role=menuitem]", (els) => els.length),
    0,
  );
  await p.keyboard.press("Escape");
  await p.waitForSelector("dialog", { hidden: true });
} finally {
  await browser.close();
}
