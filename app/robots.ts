import type { MetadataRoute } from "next";
import { siteUrl } from "../lib/article-seo";
import { productionOrigin } from "../lib/site-seo";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const origin = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: ["/api/articles/media/", "/api/hero/", "/api/service-images/", "/api/training-images/", "/api/certificates/"],
      disallow: ["/admin", "/api/"],
    },
    ...(origin === productionOrigin ? { sitemap: `${origin}/sitemap.xml` } : {}),
  };
}
