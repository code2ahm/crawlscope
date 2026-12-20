// Run after next build. A local Next server can resolve files outside the
// function trace, hiding missing packages until a serverless deployment.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const manifest = resolve(".next/server/app/api/scan/route.js.nft.json");
const trace = JSON.parse(readFileSync(manifest, "utf8"));
const files = new Set(
  trace.files.map((path) => resolve(dirname(manifest), path)),
);
const missing = new Set();
const hooks = registerHooks({
  resolve(specifier, context, next) {
    const result = next(specifier, context);
    if (result.url.startsWith("file:")) {
      const file = fileURLToPath(result.url);
      if (!files.has(file)) missing.add(file);
    }
    return result;
  },
});
try {
  const { initializeConfig } = await import("lighthouse/core/config/config.js");
  await initializeConfig("navigation", undefined, {
    onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
  });
} finally {
  hooks.deregister();
}
assert.deepEqual(
  [...missing],
  [],
  "Lighthouse imports missing from the production scan function",
);
console.log(
  "Verified Lighthouse audit dependencies in the production scan function.",
);
