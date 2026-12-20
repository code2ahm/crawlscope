export default {
  devIndicators: false,
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  experimental: { cpus: 2, webpackBuildWorker: false },
  serverExternalPackages: [
    "lighthouse",
    "puppeteer-core",
    "@sparticuz/chromium",
    "cheerio",
  ],
  outputFileTracingIncludes: {
    "/api/scan": [
      "./node_modules/@sparticuz/chromium/bin/**/*",
      "./node_modules/lighthouse/**/*",
      "./node_modules/axe-core/axe.min.js",
      // Lighthouse resolves these audits and gatherers dynamically during navigation.
      ...[
        "http-link-header",
        "js-library-detector",
        "speedline-core",
        "jpeg-js",
        "image-ssim",
        "csp_evaluator",
        "robots-parser",
      ].map((name) => "./node_modules/" + name + "/**/*"),
    ],
  },
};
