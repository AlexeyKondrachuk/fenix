import type { MetadataRoute } from "next";
import { db } from "../lib/db";
import { articlePath, siteUrl } from "../lib/article-seo";
import { getTrainings } from "../lib/trainings";
import { servicePath } from "../lib/service-options";
import { getPublishedServices, getServiceCategories } from "../lib/services";
import { indexablePagePaths, productionOrigin } from "../lib/site-seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteUrl();
  if (origin !== productionOrigin) return [];
  const [articles, trainings, services, categories] = await Promise.all([
    db().article.findMany({ where: { published: true }, select: { id: true, slug: true, updatedAt: true } }),
    getTrainings(),
    getPublishedServices(),
    getServiceCategories(),
  ]);
  return [
    ...indexablePagePaths.map(path => ({ url: origin + path })),
    ...categories.filter(section => section.published).map(section => ({ url: origin + section.href })),
    ...services.flatMap(service => service.kind === "draft" && service.slug
      ? [{ url: origin + servicePath(service.slug) }] : []),
    ...articles.map(article => ({ url: origin + articlePath(article), lastModified: article.updatedAt })),
    ...trainings.map(training => ({ url: `${origin}/psihologicheskie-treningi/${training.slug}` })),
  ];
}
