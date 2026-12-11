import type { MetadataRoute } from "next";
import { db } from "../lib/db";
import { articlePath, siteUrl } from "../lib/article-seo";
import { getTrainings } from "../lib/trainings";
import { servicePath } from "../lib/service-options";
import { getPublishedServices } from "../lib/services";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteUrl();
  if (!origin) return [];
  const [articles, trainings, services] = await Promise.all([
    db().article.findMany({ where: { published: true }, select: { id: true, slug: true, updatedAt: true } }),
    getTrainings(),
    getPublishedServices(),
  ]);
  return [
    { url: `${origin}/articles` },
    { url: `${origin}/uslugi` },
    ...services.flatMap(service => service.kind === "draft" && service.slug && service.showInCatalog
      ? [{ url: origin + servicePath(service.slug) }] : []),
    ...articles.map(article => ({ url: origin + articlePath(article), lastModified: article.updatedAt })),
    ...trainings.map(training => ({ url: `${origin}/treningi/${training.slug}` })),
  ];
}
