import { load } from "cheerio";
import type { AuditReport, Category, Finding } from "../types/audit";

export function limitation(html: string, status: number) {
  const $ = load(html);
  const title = $("title").first().text().trim();
  $("script,style,noscript,template").remove();
  const body = $("body").text().replace(/\s+/g, " ").trim();
  if (
    /^(just a moment|attention required|please wait while we verify|security verification|request blocked|access to this page has been denied|checking your browser|security (check|verification)|are you (a )?(robot|human)|access denied|captcha|verify (that )?you|one more step|vercel security checkpoint|pardon our interruption|robot check|hold on)/i.test(
      title,
    ) ||
    $(
      "#challenge-running,#challenge-form,#cf-challenge-running,#px-captcha,#challenge-stage",
    ).length ||
    /\/cdn-cgi\/challenge-platform\/.*(orchestrate\/chal|__cf_chl_opt)/is.test(
      html,
    ) ||
    (body.length < 1800 &&
      (/verify (that )?(you are|you're|you’re) (a )?human|verify your humanity|confirm (that )?you('?re| are) (a )?human|checking if you are human|please verify you are a human|just a moment[.…]+|enable javascript and disable any ad blocker|security service to protect itself from online attacks|checking (your browser|if the site connection is secure)|confirm you are human|performing security verification|enable javascript and cookies to continue|unusual traffic from your computer|press (and|&) hold to confirm|prove you.re not a robot|complete the (security check|captcha)|vercel security checkpoint/i.test(
        body,
      ) ||
        (body.length < 240 &&
          $(
            'iframe[src*="captcha"],iframe[src*="challenges.cloudflare.com"],.h-captcha,.g-recaptcha',
          ).length)))
  )
    return "This site requested human verification. We excluded the challenge page, screenshots and scores. If you manage this site, run Lighthouse in your own browser after verification.";
  if ([401, 403, 407, 429, 451].includes(status))
    return "The site restricted access. Try again later or check whether the page requires sign-in or limits automated requests.";
  if (status < 200 || status >= 400)
    return "The server did not return a successful page. Check the URL and server response before running another audit.";
  if (!html.trim() || (!body && !$("img,video,canvas,svg,main,title").length))
    return "No usable HTML page was available. Check that the URL opens a public web page.";
}

export function inspect(report: AuditReport, html: string) {
  const $ = load(html);
  const base = report.finalUrl || report.url;
  const title = $("title").first().text().trim(),
    description = $('meta[name="description" i]').attr("content")?.trim() || "";
  const h1 = $("h1").first().text().trim();
  $("script,style,noscript,template").remove();
  const body = $("body").text().trim();
  report.meta = {
    title: title.slice(0, 300),
    description: description.slice(0, 500),
    h1: h1.slice(0, 300),
    wordCount: body ? body.split(/\s+/).length : 0,
    bytes: Buffer.byteLength(html),
  };
  function check(
    id: string,
    category: Category,
    label: string,
    ok: boolean,
    detail: string,
    why: string,
    fix: string,
    review = false,
  ) {
    if (report.checks.some((c) => c.id === id)) return;
    report.checks.push({
      id,
      category,
      title: label,
      status: ok ? "pass" : review ? "review" : "issue",
      evidence: [detail.slice(0, 450)],
      why,
      fix,
    });
  }
  check(
    "document-title",
    "seo",
    "Descriptive page title",
    !!title,
    title || "No title found",
    "The title identifies the page in tabs and search results.",
    "Add a unique <title> inside <head> that describes this page.",
  );
  check(
    "meta-description",
    "seo",
    "Search description",
    !!description,
    description || "Missing or empty meta description",
    "Search engines can use this text in result snippets.",
    'Add <meta name="description" content="…"> to <head> with a short summary specific to this page.',
  );
  const canon = $('link[rel~="canonical"]').attr("href");
  check(
    "canonical",
    "seo",
    "Preferred URL declared",
    !!canon,
    canon || "No canonical link",
    "A canonical URL helps consolidate duplicate versions.",
    'If the page has variants, add a single <link rel="canonical"> with an absolute href pointing at the preferred version.',
    true,
  );
  const robots = $('meta[name="robots" i]').attr("content") || "";
  check(
    "is-crawlable",
    "seo",
    "Indexing allowed by robots meta",
    !/(noindex|none)/i.test(robots),
    robots || "No robots meta restriction detected",
    "A noindex directive can keep this page out of search.",
    "Remove noindex only if the page should appear in search results.",
    true,
  );
  check(
    "html-has-lang",
    "accessibility",
    "Document language",
    !!$("html").attr("lang")?.trim(),
    $("html").attr("lang") || "Missing lang on <html>",
    "Screen readers use this to select pronunciation.",
    'Set lang on <html> to the page language, for example lang="en".',
  );
  check(
    "viewport",
    "technical",
    "Responsive viewport",
    /width\s*=\s*device-width/i.test(
      $('meta[name="viewport"]').attr("content") || "",
    ),
    $('meta[name="viewport"]').attr("content") || "No viewport declared",
    "Phones may render a scaled-down desktop page.",
    'Add <meta name="viewport" content="width=device-width, initial-scale=1"> inside <head>.',
  );
  check(
    "is-on-https",
    "technical",
    "HTTPS delivery",
    base.startsWith("https:"),
    base,
    "HTTP leaves page traffic unencrypted.",
    "Serve the page over HTTPS and redirect HTTP requests to it.",
  );
  check(
    "landmark-one-main",
    "accessibility",
    "Main landmark",
    !!$('main,[role="main"]').length,
    $('main,[role="main"]').length + " main landmarks",
    "Screen reader users can jump directly to the primary content.",
    "Wrap the unique page content in <main>, outside shared navigation.",
    true,
  );
  check(
    "h1",
    "content",
    "Primary heading",
    !!h1,
    h1 || "No text in the first H1",
    "A clear page heading helps visitors orient themselves.",
    "Add a visible <h1> describing the main topic near the beginning of <main>.",
    true,
  );
  let prev = 0,
    skip = "";
  $("h1,h2,h3,h4,h5,h6").each((_, el) => {
    const level = Number(el.name[1]);
    if (prev && level > prev + 1 && !skip)
      skip = "H" + prev + " → H" + level + " · " + $(el).text().trim();
    prev = level;
  });
  if (prev)
    check(
      "heading-order",
      "content",
      "Heading sequence",
      !skip,
      skip || "No skipped levels",
      "Skipped levels make the outline harder to navigate.",
      "Use the next heading level for a subsection. Change visual size with CSS.",
      true,
    );
  const images = $("img");
  if (images.length) {
    for (const [id, selector, label, why, fix] of [
      [
        "image-alt",
        "img:not([alt])",
        "Image alternatives",
        "Readers using assistive technology may hear filenames.",
        'Describe the information in an alt attribute. Use alt="" for a purely decorative image.',
      ],
      [
        "unsized-images",
        "img:not([width]),img:not([height])",
        "Image dimensions",
        "Missing image space can shift content during loading.",
        "Add intrinsic width and height or reserve space with CSS aspect-ratio.",
      ],
    ]) {
      const missing = $(selector);
      check(
        id,
        id === "image-alt" ? "accessibility" : "performance",
        label,
        !missing.length,
        missing.length +
          " of " +
          images.length +
          " missing attributes. " +
          missing
            .slice(0, 3)
            .map((_, el) => $(el).attr("src")?.slice(0, 100))
            .get()
            .join(", "),
        why,
        fix,
        id === "unsized-images",
      );
    }
  }
  const og = ["title", "description", "image"].filter(
    (n) => !$('meta[property="og:' + n + '"]').attr("content"),
  );
  check(
    "sharing",
    "content",
    "Social preview",
    !og.length,
    og.length ? "Missing og:" + og.join(", og:") : "Open Graph fields found",
    "Shared links may show generic information.",
    "Set the missing Open Graph meta properties in <head>. Use an absolute URL for the preview image.",
    true,
  );
}

type Result = import("lighthouse").Result;
const guidance: Record<string, string> = {
  "landmark-one-main":
    "Wrap the main content in a single <main> element. Keep the site header, navigation and footer outside it.",
  "link-text":
    "Replace generic link text such as “Learn more” with a description of the destination, such as “View shipping options”.",
  "crawlable-anchors":
    'Use an <a href="/destination"> for navigation. Use a button for actions that do not open a URL.',
  canonical:
    'Keep a single <link rel="canonical"> in the document head. Use the absolute preferred URL and verify that it loads.',
  "robots-txt":
    "Open /robots.txt as plain text. Correct the flagged directive and verify the intended paths are still allowed.",
  "is-crawlable":
    "If this page should be indexed, check the robots meta tag and X-Robots-Tag header for noindex, then review robots.txt.",
  hreflang:
    "Use valid language and optional region codes. Add reciprocal alternate links between equivalent translations.",
  "network-dependency-tree-insight":
    "Open the Network waterfall and sort by start time. Remove intermediate redirects and move critical font or stylesheet discovery into the HTML instead of waiting for JavaScript.",
  "document-latency-insight":
    "Link directly to the final URL, cache repeatable server work and compress the HTML response. Compare the document request after each change.",
  "cls-culprits-insight":
    "Reserve space for the highlighted elements before their content arrives. Inspect shifts in the Performance panel to locate the preceding element that moved them.",
  "lcp-discovery-insight":
    'Put the main image URL in the initial HTML. Remove loading="lazy" from it and use fetchpriority="high" on this image alone.',
  "lcp-breakdown-insight":
    "Inspect the longest phase of the LCP event. Optimize the server for response delays, the image for download delays and blocking scripts for render delays.",
  "font-display-insight":
    "Set font-display: swap or optional in @font-face. Check that the fallback has similar character widths.",
  "dom-size-insight":
    "Render only visible list rows and remove unnecessary nested wrappers. Compare the element count after the change.",
  "forced-reflow-insight":
    "Read layout values together before applying style changes. Avoid measuring elements immediately after mutating them in a loop.",
  "third-parties-insight":
    "Remove unused integrations and defer nonessential embeds until interaction. Measure the remaining third-party cost in Network.",
  "legacy-javascript-insight":
    "Review browser targets in your bundler and only load legacy polyfills for browsers that need them.",
  "duplicated-javascript-insight":
    "Check the bundle analyzer for repeated modules. Deduplicate package versions and extract a common chunk.",
  "modern-http-insight":
    "Enable HTTP/2 or HTTP/3 on the server or CDN. Check the Protocol column in Network after deployment.",
  "viewport-insight":
    'Add <meta name="viewport" content="width=device-width, initial-scale=1"> inside the document head.',
  "total-byte-weight":
    "Sort Network requests by transfer size. Compress large media, remove duplicate files and defer below-the-fold content.",
  "bootup-time":
    "Profile script evaluation in Performance. Split large bundles by route and lazy-load optional widgets.",
  "mainthread-work-breakdown":
    "Move expensive computations to a worker and batch layout changes. Profile long tasks again after reloading.",
  "unsized-images":
    "Set intrinsic width and height attributes on each listed image. Keep height auto for responsive layouts.",
  "unminified-css":
    "Enable CSS minification in the production bundler and check that the page references the optimized stylesheet.",
  "unminified-javascript":
    "Build in production mode with script minification enabled and serve the resulting bundles.",
  "non-composited-animations":
    "Animate transform and opacity where possible instead of properties that trigger layout, such as top or width.",
  "image-aspect-ratio":
    "Preserve the original image ratio with height: auto or use object-fit: cover for a fixed crop.",
  "image-size-responsive":
    "Provide multiple image resolutions with srcset and sizes for the rendered size and screen density.",
  "frame-title":
    "Add a short, specific title attribute to the iframe describing what the embedded content does.",
  "meta-viewport":
    "Remove user-scalable=no and restrictive maximum-scale settings. Verify that the page still works when zoomed.",
  tabindex:
    "Remove positive tabindex values and order interactive elements in the DOM to match the visual reading order.",
  "select-name":
    "Give the select a unique id and reference it from a visible label using the for attribute.",
  "duplicate-id-aria":
    "Assign each element a unique id and update any for, aria-labelledby or aria-describedby references.",
  "html-lang-valid": "Use a valid language tag on <html>, such as en or en-GB.",
  list: "Use li elements as the direct children of ul and ol. Move unrelated elements outside the list.",
  listitem: "Place each li inside a ul or ol element.",
  "video-caption":
    'Supply synchronized captions in a WebVTT file and reference them using a track element with kind="captions".',
  "color-contrast":
    "Adjust the foreground or background of the listed elements. Aim for 4.5:1 for normal text and 3:1 for large text. Test hover and focus states too.",
  "button-name":
    "Add visible action text to each button or an aria-label for icon-only controls.",
  "link-name":
    "Give each link descriptive text that explains its destination. For an image link, describe the destination in the image alt.",
  label:
    "Associate each input with a visible <label> using matching for and id attributes.",
  "image-alt":
    'Set alt on each listed image. Describe its purpose or use alt="" if decorative.',
  "document-title": "Add one unique, descriptive <title> inside <head>.",
  "meta-description":
    'Write a page-specific summary and set it in <meta name="description" content="…">.',
  "html-has-lang":
    "Set the lang attribute on <html> to the primary language, such as en.",
  "unused-javascript":
    "Open Coverage in DevTools, identify unused modules in the listed bundles and load optional features with dynamic import().",
  "unused-css-rules":
    "Split styles by route and remove unused selectors after testing responsive states.",
  "render-blocking-insight":
    "Inline critical above-the-fold CSS and defer scripts that do not build the first screen.",
  "image-delivery-insight":
    "Resize the listed images to their display dimensions. Supply responsive srcset sizes and compressed WebP or AVIF variants.",
  "cache-insight":
    "Set a long Cache-Control max-age on versioned static assets. Change their filenames on each update.",
  "largest-contentful-paint":
    "Identify the LCP element in the Performance panel. Prioritize its request, remove lazy loading above the fold and reduce server delay.",
  "first-contentful-paint":
    "Reduce initial server work, inline essential CSS and defer scripts that block the first render.",
  "total-blocking-time":
    "Record a Performance trace and split main-thread tasks longer than 50 ms. Defer nonessential third-party scripts.",
  "cumulative-layout-shift":
    "Reserve dimensions for media and banners before they load. Avoid inserting content above visible text.",
  "speed-index":
    "Prioritize the first viewport. Load below-the-fold images lazily and postpone nonessential widgets.",
  "heading-order":
    "Nest headings in sequence, for example H2 then H3. Use CSS for visual sizing.",
  "target-size":
    "Increase the tap area of the listed controls and add space between adjacent targets.",
  "errors-in-console":
    "Reproduce the first console error in a clean browser profile, resolve its failing request or script and reload.",
};

function evidence(details: unknown) {
  const lines = new Set<string>();
  function walk(value: unknown, depth = 0) {
    if (!value || typeof value !== "object" || depth > 6 || lines.size >= 5)
      return;
    const row = value as Record<string, unknown>;
    const line = [
      "selector",
      "snippet",
      "url",
      "href",
      "text",
      "source",
      "explanation",
      "failureSummary",
      "message",
      "wastedBytes",
      "wastedMs",
    ]
      .map((key) => {
        const v = row[key];
        if (typeof v === "string" && !v.startsWith("data:"))
          return v.slice(0, 240);
        if (
          typeof v === "number" &&
          (key === "wastedBytes" || key === "wastedMs")
        )
          return (
            Math.round(v) +
            (key === "wastedBytes"
              ? " bytes potential savings"
              : " ms potential savings")
          );
      })
      .filter(Boolean)
      .join(" · ");
    if (line && !("type" in row && row.type === "opportunity")) lines.add(line);
    for (const child of Object.values(row).slice(0, 30)) walk(child, depth + 1);
  }
  walk(details);
  return [...lines];
}

export function readLighthouse(report: AuditReport, lhr: Result) {
  if (lhr.runtimeError) throw Error(lhr.runtimeError.code);
  const seen = new Set<string>();
  const perf = lhr.categories.performance;
  if (perf && perf.score == null) {
    const missing = perf.auditRefs
      .filter((ref) => ref.weight > 0 && lhr.audits[ref.id]?.score == null)
      .map((ref) => ref.id);
    const names: Record<string, string> = {
      "speed-index": "Speed Index",
      "first-contentful-paint": "First Contentful Paint",
      "largest-contentful-paint": "Largest Contentful Paint",
      "total-blocking-time": "Total Blocking Time",
      "cumulative-layout-shift": "Cumulative Layout Shift",
    };
    if (missing.length) {
      const labels = missing.map((id) => names[id] || id).join(", ");
      report.warnings.push(
        "Lighthouse could not calculate " +
          labels +
          ". The Performance and overall scores are unavailable. Other measurements are shown separately.",
      );
      for (const id of missing)
        console.warn(
          "Unscored Lighthouse metric",
          id,
          lhr.audits[id]?.errorMessage?.slice(0, 180),
        );
    }
  }
  const checks: Finding[] = [];
  for (const key of [
    "performance",
    "accessibility",
    "best-practices",
    "seo",
  ] as const) {
    const group = lhr.categories[key];
    const category = key === "best-practices" ? "bestPractices" : key;
    if (group?.score != null)
      report.lighthouse[category] = Math.round(group.score * 100);
    for (const { id } of group?.auditRefs ?? []) {
      const audit = lhr.audits[id];
      if (
        !audit ||
        seen.has(id) ||
        audit.score == null ||
        !["binary", "numeric", "metricSavings"].includes(audit.scoreDisplayMode)
      )
        continue;
      seen.add(id);
      const link = audit.description.match(/\]\((https:\/\/[^)]+)\)/)?.[1];
      const why = audit.description
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/Learn more.*$/i, "")
        .trim();
      const status =
        audit.score >= 0.9
          ? "pass"
          : audit.score < 0.5 && !id.endsWith("-insight")
            ? "issue"
            : "review";
      const items = evidence(audit.details);
      const action = items.find((x) =>
        /fix any|ensure |must |requires /i.test(x),
      );
      const suggestion = id.startsWith("aria-")
        ? "Inspect the listed element in the Accessibility tree. Prefer a native HTML control and correct the role, name and attributes identified by the check. Verify it with a keyboard and screen reader."
        : undefined;
      checks.push({
        id,
        category,
        title: audit.title,
        status,
        why,
        link,
        evidence: [audit.displayValue, ...items].filter(
          (v): v is string => !!v,
        ),
        fix:
          guidance[id] ||
          suggestion ||
          action ||
          "Review “" +
            audit.title +
            "” in DevTools Lighthouse" +
            (items.length ? " for the affected items above" : "") +
            ". " +
            (link
              ? "Follow the linked remediation steps, then rerun the audit."
              : "Repeat the check after applying the recommendation."),
      });
    }
  }
  report.checks = checks;
  for (const [id, name, goal] of [
    ["largest-contentful-paint", "Largest Contentful Paint", 2500],
    ["first-contentful-paint", "First Contentful Paint", 1800],
    ["total-blocking-time", "Total Blocking Time", 200],
    ["cumulative-layout-shift", "Cumulative Layout Shift", 0.1],
  ] as const) {
    const value = lhr.audits[id]?.numericValue;
    if (value != null && Number.isFinite(value))
      report.metrics.push({
        name,
        goal,
        value,
        unit: goal < 1 ? "" : "ms",
        fix: guidance[id],
      });
  }
  for (const warning of lhr.runWarnings ?? [])
    if (typeof warning === "string") report.warnings.push(warning);
}
