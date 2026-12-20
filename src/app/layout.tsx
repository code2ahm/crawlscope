import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { Nav } from "@/components/shared/Nav";
import { Footer } from "@/components/shared/Footer";
import "./globals.css";
import "./interface.css";
import "./guides.css";

import { siteUrl } from "@/lib/metadata";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "CrawlScope",
  title: {
    default: "CrawlScope | Free Website Audit Tool",
    template: "%s | CrawlScope",
  },
  description:
    "Check a web page for performance, SEO, accessibility and best practices. Get Lighthouse scores and practical fixes with CrawlScope.",
  manifest: "/site.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: { "max-image-preview": "large" },
  },
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
  referrer: "no-referrer",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={GeistSans.className}>
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
