import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ActionLink from "../../../../components/ActionLink";
import Breadcrumbs from "../../../../components/Breadcrumbs";
import { siteUrl } from "../../../../lib/article-seo";
import { categories, servicePath, serviceSpecialists } from "../../../../lib/service-options";
import { getPublishedService } from "../../../../lib/services";
import site from "../../../site.module.scss";
import styles from "../services.module.scss";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublishedService(slug);
  if (!service) notFound();
  return {
    title: `${service.title} — Феникс`,
    description: service.summary,
    alternates: { canonical: (siteUrl() || "") + servicePath(slug) },
  };
}

export default async function ServicePage({ params }: Props) {
  const service = await getPublishedService((await params).slug);
  if (!service) notFound();

  const category = categories.find(item => item.value === service.category);
  const specialist = serviceSpecialists.find(item => item.value === service.specialist);
  const sections = [
    { label: "Об услуге", text: service.content },
    { label: "Кому подходит", text: service.audience },
    { label: "Как проходит", text: service.process },
  ];

  return <main className={`${styles.main} ${site.publicMain}`}>
    <Breadcrumbs items={[
      { label: "Главная", href: "/" }, { label: "Услуги", href: "/uslugi" }, { label: service.title },
    ]} />
    <header className={styles.hero}>
      {category && <Link className={styles.category} href={`/uslugi#${category.value}`}>{category.label}</Link>}
      <h1>{service.title}</h1>
      <p>{service.summary}</p>
    </header>
    <div className={styles.detail}>
      <article className={styles.copy}>
        {sections.map(({ label, text }) => text && <section key={label}>
          <h2>{label}</h2>
          {text.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </section>)}
      </article>
      <aside className={styles.booking} data-category={service.category}>
        <h2>Запись на приём</h2>
        {specialist && <p>Специалист <Link href={specialist.href}>{specialist.label}</Link></p>}
        <ActionLink href="/contacts">Связаться с центром</ActionLink>
      </aside>
    </div>
  </main>;
}
