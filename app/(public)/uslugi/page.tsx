import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "../../../components/Breadcrumbs";
import ChildPsychologistIcon from "../../../components/icons/ChildPsychologistIcon";
import ProfileIcon from "../../../components/icons/ProfileIcon";
import { siteUrl } from "../../../lib/article-seo";
import { serviceCatalogItemId } from "../../../lib/service-options";
import { getServiceCatalog, serviceHref } from "../../../lib/services";
import site from "../../site.module.scss";
import ServiceCards from "./ServiceCards";
import styles from "./services.module.scss";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Услуги — Феникс",
  description: "Психотерапия для взрослых и детская психология в центре «Феникс» в Тольятти.",
  alternates: { canonical: `${siteUrl() || ""}/uslugi` },
};

const icons = { adult: "people", methods: "methods", formats: "checklist" } as const;

function ServiceLinks({ services }: { services: Awaited<ReturnType<typeof getServiceCatalog>>[number]["services"] }) {
  if (!services.length) return null;
  return <ul className={styles.subgroupLinks} role="list">
    {services.map(service => {
      const href = serviceHref(service);
      return <li key={service.id}>{href ? <Link href={href}>{service.title}<span aria-hidden="true">↗</span></Link> : service.title}</li>;
    })}
  </ul>;
}

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [groups, query] = await Promise.all([getServiceCatalog(), searchParams]);
  const selected = groups.find(group => group.value === query.category);

  return <main className={`${styles.main} ${site.publicMain}`}>
    <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Услуги" }]} />
    <header className={styles.hero}>
      <h1>Услуги центра «Феникс»</h1>
      <p>Психотерапия для взрослых и помощь детям и родителям. Выберите направление, чтобы узнать, как проходит работа и как записаться.</p>
    </header>
    {groups.length > 1 && <nav className={styles.navigation} aria-label="Разделы услуг">
      <Link href="/uslugi" scroll={false} aria-current={!selected ? "page" : undefined}>Все услуги</Link>
      {groups.map(group => <Link key={group.value} href={`/uslugi?category=${group.value}`}
        scroll={false} aria-current={selected === group ? "page" : undefined}>{group.label}</Link>)}
    </nav>}
    {(selected ? [selected] : groups).map(group => <section key={group.value} id={group.value} className={styles.group}
        aria-labelledby={`services-${group.value}`}>
        <h2 id={`services-${group.value}`}>
          <span className={styles.icon}>
            {group.value === "child" ? <ChildPsychologistIcon /> : <ProfileIcon name={icons[group.value]} />}
          </span>
          {group.label}
        </h2>
        {group.textItems.length > 0 ? <ul className={styles.textItems}>
          {group.textItems.map(item => <li key={item.id} id={serviceCatalogItemId(item.id)}>{item.title}</li>)}
        </ul> : <>
          {group.value === "child"
            ? <ServiceLinks services={group.services.filter(service => !service.catalogGroup)} />
            : <ServiceCards services={group.services.filter(service => !service.catalogGroup)} category={group.value} />}
          {[...new Set(group.services.map(service => service.catalogGroup).filter(Boolean))].map(title =>
            <details key={title} className={styles.subgroup}>
              <summary>{title}</summary>
              <ServiceLinks services={group.services.filter(service => service.catalogGroup === title)} />
            </details>)}
        </>}
      </section>)}
    {!groups.length && <p>Каталог обновляется. <Link href="/contacts">Уточнить услуги у специалистов</Link>.</p>}
  </main>;
}
