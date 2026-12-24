import Link from "next/link";
import Breadcrumbs from "../../../components/Breadcrumbs";
import type { ServiceCategory } from "../../../generated/prisma/client";
import { getServiceCategories, serviceHref } from "../../../lib/services";
import { categoryBlocks } from "../../../lib/service-content";
import ContentBlocks from "./ContentBlocks";
import template from "./ServiceTemplate.module.scss";
import styles from "./services.module.scss";

export default async function CategoryTemplate({ section }: { section: ServiceCategory }) {
  const items = (await getServiceCategories()).find(item => item.slug === section.slug)?.items ?? [];
  const content = categoryBlocks(section);
  return <article className={template.template} data-category={section.section}>
    <Breadcrumbs items={[
      { label: "Главная", href: "/" },
      { label: "Услуги", href: "/uslugi" },
      { label: section.title },
    ]} />
    <h1>{section.title}</h1>
    {content.length > 0 && <div className={template.section}>
      <ContentBlocks content={content} child={section.section === "child"} />
    </div>}
    {items.length > 0 && <section>
      <h2>Услуги категории</h2>
      <ul className={styles.subgroupLinks} role="list">
        {items.map(item => {
          const href = serviceHref(item);
          return <li key={item.id}>
            {href ? <Link href={href}>{item.title}<span className={styles.next} aria-hidden="true" /></Link> : item.title}
            {item.summary && <p>{item.summary}</p>}
          </li>;
        })}
      </ul>
    </section>}
  </article>;
}
