import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "../../../../../lib/db";
import { siteUrl } from "../../../../../lib/article-seo";
import site from "../../../../site.module.scss";
import CategoryTemplate from "../../CategoryTemplate";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

const sectionFor = cache(async (slug: string) => {
  const section = await db().serviceCategory.findUnique({ where: { slug, published: true } });
  return section ?? notFound();
});

export async function generateMetadata({ params }: Props) {
  const section = await sectionFor((await params).slug);
  return {
    title: section.seoTitle.trim() ? { absolute: section.seoTitle.trim() } : section.title,
    description: section.seoDescription.trim() || section.description.trim().slice(0, 160) || undefined,
    alternates: { canonical: (siteUrl() || "") + `/uslugi/category/${section.slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const section = await sectionFor((await params).slug);
  return <main className={site.content}>
    <CategoryTemplate section={section} />
  </main>;
}
