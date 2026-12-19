import Link from "next/link";
import Breadcrumbs from "../../../../../components/Breadcrumbs";
import { notFound } from "next/navigation";
import { getServiceCategories, serviceHref } from "../../../../../lib/services";
import { siteUrl } from "../../../../../lib/article-seo";
import site from "../../../../site.module.scss";
import styles from "../../services.module.scss";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

async function sectionFor({ params }: Props) {
  const { slug } = await params;
  return (await getServiceCategories()).find(section => section.published && section.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const section = await sectionFor(props);
  return { title: section.title, description: section.description.slice(0, 160) || undefined, alternates: { canonical: (siteUrl() || "") + section.href } };
}

export default async function CategoryPage(props: Props) {
  const section = await sectionFor(props);
  return <main className={site.content}>
    <Breadcrumbs items={[
      { label: "Главная", href: "/" },
      { label: "Услуги", href: "/uslugi" },
      { label: section.title },
    ]} />
    <h1>{section.title}</h1>
    {section.description && <p style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{section.description}</p>}
    <ul className={styles.subgroupLinks} role="list">
      {section.items.map(item => {
        const href = serviceHref(item);
        return <li key={item.id}>
          {href ? <Link href={href}>{item.title}<span className={styles.next} aria-hidden="true" /></Link> : item.title}
          {item.summary && <p>{item.summary}</p>}
        </li>;
      })}
    </ul>
  </main>;
}
