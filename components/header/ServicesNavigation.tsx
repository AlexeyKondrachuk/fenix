import Link from "next/link";
import { serviceCatalogItemId } from "../../lib/service-options";
import { getServiceCatalog, getServiceCategories, serviceHref } from "../../lib/services";
import styles from "./ServicesNavigation.module.scss";

type Item = Awaited<ReturnType<typeof getServiceCatalog>>[number]["services"][number];

function links(items: Item[]) {
  return items.map(item => <li key={item.id}>
    <Link href={serviceHref(item) ?? `/uslugi#${serviceCatalogItemId(item.id)}`} prefetch={false}>{item.title}</Link>
  </li>);
}

export default async function ServicesNavigation() {
  const sections = await getServiceCategories();
  const adult = (await getServiceCatalog()).find(group => group.value === "adult");
  const directions = sections.filter(section => section.section === "adult");
  return <>
    <Link href="/uslugi" className={styles.all}>Все услуги</Link>
    <div className={styles.columns}>
      {(adult || directions.length > 0) && <section className={styles.column}>
        <h2>{adult?.label ?? "Психотерапия для взрослых"}</h2>
        <ul role="list">
          {directions.map(section =>
            <li key={section.slug}>
              {!section.items.length ? <Link href={section.href}>{section.title}</Link> : <details className={styles.subgroup}>
                <summary className={styles.withArrow}>{section.title}</summary>
                <ul role="list">
                  {section.published && <li><Link href={section.href}><strong>О категории</strong></Link></li>}
                  {links(section.items)}
                </ul>
              </details>}
            </li>)}
          {links(adult?.services.filter(item => !item.catalogGroup) ?? [])}
        </ul>
      </section>}
      {sections.filter(section => section.section !== "adult").map(section =>
        <section key={section.slug} className={styles.column}>
          <h2>{section.published ? <Link href={section.href}>{section.title}</Link> : section.title}</h2>
          <ul role="list">{links(section.items)}</ul>
        </section>)}
    </div>
  </>;
}
