import type { Metadata } from "next";

export const siteUrl = "https://crawlscope.vercel.app";
export function pageMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  const socialTitle = path === "/" ? title : title + " | CrawlScope";
  const image = {
    url: "/preview1.png",
    width: 1600,
    height: 840,
    alt: "CrawlScope website audit tool with a URL scanner and sample Lighthouse report",
  };
  return {
    title: { absolute: socialTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "CrawlScope",
      locale: "en_US",
      title: socialTitle,
      description,
      url: path,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
  };
}
