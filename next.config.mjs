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
    ],
  },
};
