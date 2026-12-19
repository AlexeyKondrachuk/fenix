import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "../../../components/Breadcrumbs";
import MenuIcon from "../../../components/icons/MenuIcon";
import ProfileIcon from "../../../components/icons/ProfileIcon";
import InternalLinkText from "../../../components/InternalLinkText";
import { siteUrl } from "../../../lib/article-seo";
import { getInternalLinkRanges } from "../../../lib/internal-links";
import { catalogHeading, catalogIntro, catalogSource, catalogSubgroupId } from "../../../lib/internal-link-text";
import { serviceCatalogItemId } from "../../../lib/service-options";
import { getServiceCategories, getServiceCatalog, serviceHref } from "../../../lib/services";
import { catalogSubgroups } from "../../../lib/catalog-groups";
import { normalizeSearchText, searchPath, searchQueryLimit, searchWords } from "../../../lib/site-search";
import site from "../../site.module.scss";
import CatalogAnchor from "./CatalogAnchor";
import CatalogSearch from "./CatalogSearch";
import ServiceCards from "./ServiceCards";
import styles from "./services.module.scss";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Услуги — Феникс",
  description: "Психотерапия для взрослых и детская психология в центре «Феникс» в Тольятти.",
  alternates: { canonical: `${siteUrl() || ""}/uslugi` },
};

const tabLabels = { adult: "Взрослые", child: "Дети", methods: "Методы", formats: "Форматы" } as const;

type CatalogGroup = Awaited<ReturnType<typeof getServiceCatalog>>[number];
type CatalogItem = CatalogGroup["services"][number] | CatalogGroup["textItems"][number];

function itemHref(item: CatalogItem) {
  return "kind" in item ? serviceHref(item) : null;
}

function ServiceLinks({ services, linked }: { services: CatalogItem[]; linked: (key: string, text: string) => React.ReactNode }) {
  if (!services.length) return null;
  return <ul className={styles.subgroupLinks} role="list">
    {services.map(service => {
      const href = itemHref(service);
      return <li key={service.id} id={serviceCatalogItemId(service.id)}>{href
        ? <Link href={href}>{service.title}<span className={styles.next} aria-hidden="true" /></Link>
        : <span>{linked(service.id, service.title)}</span>}</li>;
    })}
  </ul>;
}

function formatIcon(id: string) {
  if (id.includes("ochnaya")) return <MenuIcon name="pin" />;
  if (id.includes("onlayn")) return <MenuIcon name="laptop" />;
  if (id.includes("grupp")) return <ProfileIcon name="people" />;
  if (id.includes("semeynaya")) return <ProfileIcon name="heart" />;
  return <ProfileIcon name="conversation" />;
}

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const [groups, query, links] = await Promise.all([getServiceCatalog(), searchParams, getInternalLinkRanges(catalogSource)]);
  const categoryPages = await getServiceCategories();
  const publishedPages = categoryPages.filter(section => section.published);
  const categoryLink = (section: string, title: string) => {
    const page = publishedPages.find(item => item.section === section && item.title === title);
    return page ? <Link href={page.href}>{title} ↗</Link> : title;
  };
  const selected = groups.find(group => group.value === query.category);
  const search = typeof query.q === "string" ? query.q.trim().slice(0, searchQueryLimit) : "";
  const words = searchWords(search);
  const searching = words.length > 0;
  const matches = (value: string) => words.every(word => normalizeSearchText(value).includes(word));
  const linked = (key: string, text: string) => <InternalLinkText text={text} ranges={links.get(key)} />;
  const catalogUrl = (category?: string, value = search) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (value) params.set("q", value);
    return params.size ? `/uslugi?${params}` : "/uslugi";
  };
  const sections = (selected ? [selected] : groups).flatMap(group => {
    const items: CatalogItem[] = group.textItems.length ? group.textItems : group.services;
    const visible = items.filter(item => matches(`${group.label} ${item.catalogGroup} ${item.title} ${item.summary}`));
    const subgroups = catalogSubgroups(group.value, items).sort((a, b) =>
      categoryPages.findIndex(item => item.title === a.title) - categoryPages.findIndex(item => item.title === b.title)
    ).flatMap(subgroup => {
      const items = matches(`${group.label} ${subgroup.title} ${subgroup.description ?? ""}`)
        ? subgroup.items : subgroup.items.filter(item => visible.includes(item));
      return items.length ? [{ ...subgroup, items }] : [];
    });
    const standalone = visible.filter(item => !item.catalogGroup);
    return (group.value === "formats" ? visible.length : standalone.length || subgroups.length)
      ? [{ ...group, visible, standalone, subgroups }] : [];
  });

  const standalonePages = publishedPages.filter(page => !page.items.length &&
    (!selected || page.section === selected.value) && matches(page.title));
  return <main className={`${styles.main} ${styles.catalog} ${site.publicMain}`}>
    <CatalogAnchor key={`${selected?.value ?? ""}:${search}`} />
    <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Услуги" }]} />
    <header className={styles.hero}>
      <h1>{linked("title", catalogHeading)}</h1>
      <p>{linked("intro", catalogIntro)}</p>
    </header>
    <CatalogSearch query={search} category={selected?.value} />
    {groups.length > 1 && <nav className={styles.navigation} aria-label="Разделы услуг">
      <Link href={catalogUrl()} scroll={false} aria-current={!selected ? "page" : undefined}>Все услуги</Link>
      {groups.map(group => <Link key={group.value} href={catalogUrl(group.value)}
        scroll={false} aria-current={selected === group ? "page" : undefined}>{tabLabels[group.value]}</Link>)}
    </nav>}
    {searching && <p className={styles.searchStatus} aria-live="polite">
      Поиск: «{search}» <Link href={searchPath(search)}>Искать по всему сайту</Link>
      <Link href={catalogUrl(selected?.value, "")}>Сбросить</Link>
    </p>}
    {standalonePages
      .map(page => <h2 key={page.slug}><Link href={page.href}>{page.title}</Link></h2>)}
    {sections.map(group => <section key={group.value} id={group.value} className={styles.group}
        aria-labelledby={`services-${group.value}`}>
        <h2 id={`services-${group.value}`}>{group.value === "adult" ? linked(group.value, group.label) : categoryLink(group.value, group.label)}</h2>
        {group.value === "formats" ? <ul className={styles.formatGrid} role="list">
          {group.visible.map(item => {
            const href = itemHref(item);
            return <li key={item.id} id={serviceCatalogItemId(item.id)}>
              {formatIcon(item.id)}
              {href ? <Link className={styles.formatLink} href={href}>
                {item.title}<span aria-hidden="true">↗</span>
              </Link> : <span>{linked(item.id, item.title)}</span>}
            </li>;
          })}
        </ul> : <>
          <div className={styles.disclosures} data-category={group.value} data-searching={searching}>
            {group.subgroups.map(({ title, description, items }) => <details
              key={`${search}:${title}`} id={catalogSubgroupId(group.value, title)} data-catalog-group
              name={!searching && group.value === "adult" ? "adult-services" : undefined} open={searching || undefined}>
              <summary>
                <strong>{title}</strong>
                {description && <span className={styles.description}>{description}</span>}
                {group.value === "adult" && <span className={styles.more} aria-hidden="true">Подробнее</span>}
                <span className={styles.chevron} aria-hidden="true" />
              </summary>
              <div className={styles.panel}>
                {group.value === "adult" && <h3>{categoryLink(group.value, title)}</h3>}
                <ServiceLinks services={items} linked={linked} />
              </div>
            </details>)}
          </div>
          {group.value === "adult"
            ? <ServiceCards services={group.services.filter(item => group.standalone.includes(item))} category={group.value} links={links} />
            : <ServiceLinks services={group.standalone} linked={linked} />}
        </>}
      </section>)}
    {!groups.length && !publishedPages.length && <p>Каталог обновляется. <Link href="/contacts">Уточнить услуги у специалистов</Link>.</p>}
    {searching && !standalonePages.length && !sections.length && <p>Ничего не найдено. Попробуйте другое название или посмотрите <Link href={catalogUrl(undefined, "")}>весь каталог</Link>.</p>}
    <aside className={styles.contact}>
      <h2>Не знаете, с чего начать?</h2>
      <p>Специалист поможет разобраться в вашей ситуации и подобрать подходящий формат работы.</p>
      <Link href="/contacts">Связаться с нами</Link>
    </aside>
  </main>;
}
