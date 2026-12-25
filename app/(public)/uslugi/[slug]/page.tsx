import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import Breadcrumbs from "../../../../components/Breadcrumbs";
import { pageMetadata } from "../../../../lib/site-seo";
import { servicePath } from "../../../../lib/service-options";
import { getPublishedService, getServiceCategory } from "../../../../lib/services";
import { getInternalLinkRanges } from "../../../../lib/internal-links";
import { db } from "../../../../lib/db";
import site from "../../../site.module.scss";
import styles from "../services.module.scss";
import ServiceTemplate from "../ServiceTemplate";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

const getServiceForRoute = cache(async (slug: string) => {
  const service = await getPublishedService(slug);
  if (service) return service;
  const previous = await db().serviceSlugHistory.findUnique({
    where: { slug, service: { published: true, kind: "draft" } },
    select: { service: { select: { slug: true } } },
  });
  if (previous?.service.slug) permanentRedirect(servicePath(previous.service.slug));
  notFound();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceForRoute(slug);
  const seoTitle = service.seoTitle.trim();
  return {
    ...pageMetadata(servicePath(service.slug || slug), seoTitle || service.title, service.seoDescription.trim() || service.summary.trim() || undefined),
    ...(seoTitle ? { title: { absolute: seoTitle } } : {}),
  };
}

export default async function ServicePage({ params }: Props) {
  const service = await getServiceForRoute((await params).slug);

  const section = await getServiceCategory(service);
  return <main className={`${styles.main} ${site.publicMain}`}>
    <Breadcrumbs items={[
      { label: "Главная", href: "/" },
      { label: "Услуги", href: "/uslugi" },
      ...(section?.published ? [{ label: section.title, href: section.href }] : []),
      { label: service.title },
    ]} />
    <div className={styles.serviceContent}>
      <ServiceTemplate service={service} links={await getInternalLinkRanges(`service:${service.id}`)} />
    </div>
  </main>;
}
