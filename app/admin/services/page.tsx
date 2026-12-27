import Link from "next/link";
import ServiceTemplate from "../../(public)/uslugi/ServiceTemplate";
import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { serviceRedirectSources } from "../../../lib/service-redirects";
import { serviceHref } from "../../../lib/services";
import { normalizeSearchText, searchQueryLimit, searchWords } from "../../../lib/site-search";
import site from "../../site.module.scss";
import { destinations } from "./options";
import ServiceEditor from "./ServiceEditor";
import AnchorEditor from "./AnchorEditor";
import CategoryTemplate from "../../(public)/uslugi/CategoryTemplate";
import CategoryEditor from "./CategoryEditor";
import { getServiceAnchors } from "./anchors";
import { getPageOptions } from "./page-options";
import styles from "./services.module.scss";

function EditorNavigation({ back, label, preview }: { back: string; label: string; preview?: string }) {
  if (!preview) return <Link href={back}>{label}</Link>;
  return <div className={styles.editorNavigation}>
    <Link href={back}>{label}</Link>
    <Link href={preview} target="_blank" rel="noopener" className={styles.previewButton}>
      Предпросмотр сохранённой страницы ↗
    </Link>
  </div>;
}

export default async function AdminServices({ searchParams }: {
  searchParams: Promise<{ id?: string; new?: string; category?: string; createCategory?: string; anchor?: string; preview?: string; q?: string | string[] }>;
}) {
  if (!await authorized()) redirect("/admin");
  const query = await searchParams;
  const search = (Array.isArray(query.q) ? query.q[0] : query.q)?.trim().slice(0, searchQueryLimit) ?? "";
  const searchSuffix = search ? `&q=${encodeURIComponent(search)}` : "";
  const listUrl = search ? `/admin/services?q=${encodeURIComponent(search)}` : "/admin/services";

  if (query.anchor === "1") {
    const anchors = await getServiceAnchors();
    return <main className={site.content}>
      <Link href="/admin/services">← Все услуги</Link>
      <h1>Создать якорь</h1>
      <p>Выберите страницу и существующий блок. Адрес ссылки сохраняется при переименовании блока.</p>
      <AnchorEditor enabled={anchors.map(item => item.value)} />
    </main>;
  }

  const groups = await db().serviceCategory.findMany({
    select: { slug: true, section: true, title: true, published: true },
    orderBy: { position: "asc" },
  });
  const ordered = [...groups.filter(group => group.section === "adult"),
    ...["child", "methods", "formats"].flatMap(section => groups.filter(group => group.section === section))];
  if (query.category || query.createCategory) {
    const category = query.category ? await db().serviceCategory.findUnique({ where: { slug: query.category } }) : null;
    if (category && query.preview === "1") {
      return <main className={site.content}>
        <Link href={`/admin/services?category=${category.slug}`}>← К редактированию категории</Link>
        <p>Предпросмотр сохранённой страницы категории</p>
        <CategoryTemplate section={category} />
      </main>;
    }
    return <main className={`${site.content} ${styles.editorPage}`}>
      <EditorNavigation back="/admin/services" label="← Все услуги"
        preview={category ? `/admin/services?category=${category.slug}&preview=1` : undefined} />
      <h1>{category ? "Редактирование категории" : "Новая категория для взрослых"}</h1>
      {category?.published && <p><Link href={`/uslugi/category/${category.slug}`}>Открыть страницу ↗</Link></p>}
      {query.category && !category ? <p>Категория не найдена.</p> :
        <CategoryEditor key={category?.slug ?? "new"} category={category}
          siblings={ordered.filter(group => group.section === "adult" && group.slug !== category?.slug).map(group => group.title)} />}
    </main>;
  }
  const services = await db().service.findMany({
    orderBy: [{ position: "asc" }, { title: "asc" }],
    select: { id: true, category: true, title: true, position: true, catalogGroup: true, published: true, kind: true, href: true, slug: true },
  });
  if (query.new === "1" || query.id) {
    const [service, anchors] = await Promise.all([
      query.id ? db().service.findUnique({ where: { id: query.id }, include: { slugHistory: { select: { slug: true } } } }) : null,
      getServiceAnchors(),
    ]);
    const previous = service?.slugHistory.map(item => item.slug) ?? [];
    const sources = service ? [
      ...serviceRedirectSources(service.id, service.slug ? [service.slug, ...previous] : previous),
      ...previous.map(slug => `/uslugi/${slug}`),
    ] : [];
    if (service?.kind === "draft" && query.preview === "1") {
      return <main className={site.content}>
        <p><Link href={`/admin/services?id=${service.id}${searchSuffix}`}>← К редактированию пункта каталога</Link></p>
        <p>Предпросмотр сохранённой версии страницы</p>
        <ServiceTemplate service={service} />
      </main>;
    }
    return <main className={`${site.content} ${styles.editorPage}`}>
      <EditorNavigation back={listUrl} label={search ? "← К результатам поиска" : "← Все услуги"}
        preview={service?.kind === "draft" ? `/admin/services?id=${service.id}&preview=1${searchSuffix}` : undefined} />
      <h1>{service?.category === "methods" ? "Редактирование метода" : query.id ? "Редактирование пункта каталога" : "Новый пункт каталога"}</h1>
      {query.id && !service ? <p>Пункт каталога не найден.</p> :
        <ServiceEditor pages={await getPageOptions(service?.id)} groups={ordered.map(({ section, title }) => ({ section, title }))} entries={services} key={service?.id ?? "new"} service={service} redirects={sources} anchors={anchors} search={search} />}
    </main>;
  }

  const words = searchWords(search);
  const matchingServices = search ? services.filter(({ title }) => {
    const text = normalizeSearchText(title);
    return words.length ? words.every(word => text.includes(word)) : text.includes(normalizeSearchText(search));
  }) : services;
  const sections = [
    ...ordered.map(group => ({ title: group.title, group, items: matchingServices.filter(item =>
      item.category === group.section && item.catalogGroup === (group.section === "adult" ? group.title : "")) })),
    { group: null, title: "Другие услуги для взрослых", items: matchingServices.filter(item =>
      item.category === "adult" && !item.catalogGroup) },
    { group: null, title: "Черновики из прежнего каталога", items: matchingServices.filter(item => item.catalogGroup === "__archive__") },
  ];
  return <main className={site.content}>
    <h1>Услуги</h1>
    <Link href="/admin/services?new=1">+ Добавить пункт каталога</Link>
    <p><Link href="/admin/services?createCategory=1">+ Добавить категорию для взрослых</Link></p>
    <p><Link href="/uslugi">Открыть каталог услуг ↗</Link></p>
    <p><Link href="/admin/services?anchor=1">+ Создать якорь</Link></p>
    <p>Черновики видны только в админке. Публикация добавляет услугу в меню и каталог одновременно.</p>
    <form action="/admin/services" method="get" role="search" className={site.form}>
      <label>Поиск по названию услуги или метода
        <input key={search} name="q" type="search" defaultValue={search} maxLength={searchQueryLimit} />
      </label>
      <div className={styles.blockControls}>
        <button type="submit">Найти</button>
        {search && <Link href="/admin/services">Сбросить поиск</Link>}
      </div>
    </form>
    {search && <p role="status">{matchingServices.length ? `Найдено: ${matchingServices.length}` : "Услуги и методы не найдены."}</p>}
    <div className={styles.groups}>
      {sections.filter(section => section.items.length || (section.group && !search)).map(({ title, items, group }) =>
        <section key={title}>
          <h2>{title}</h2>
          {group && <div className={styles.categoryBar}>
            <Link href={`/admin/services?category=${group.slug}`}>Редактировать категорию</Link>
            <span className={group.published ? styles.live : styles.draft}>{group.published ? "Страница опубликована" : "Без опубликованной страницы"}</span>
          </div>}
          <ol>{items.map(service => <li key={service.id} value={service.position} className={service.published ? styles.live : styles.draft}>
            <Link href={`/admin/services?id=${service.id}${searchSuffix}`}>{service.title}</Link>
            <span>{service.published ? "Опубликовано" : service.kind === "empty" ? "Не заполнено" : "Черновик"}{service.kind !== "empty" && ` · ${service.category === "methods" && service.kind === "draft" ? "Страница метода" : destinations.find(item => item.value === service.kind)?.label}`}</span>
            {service.published && serviceHref(service) && <Link href={serviceHref(service)!}>Открыть на сайте ↗</Link>}
          </li>)}</ol>
        </section>)}
    </div>
  </main>;
}
