import Link from "next/link";
import ServiceTemplate from "../../(public)/uslugi/ServiceTemplate";
import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { getHiddenServiceMenuSections, serviceCatalogGroup, serviceHref } from "../../../lib/services";
import { normalizeSearchText, searchQueryLimit, searchWords } from "../../../lib/site-search";
import site from "../../site.module.scss";
import { categories, destinations } from "./options";
import ServiceEditor from "./ServiceEditor";
import AnchorEditor from "./AnchorEditor";
import MenuVisibility from "./MenuVisibility";
import { getServiceAnchors } from "./anchors";
import styles from "./services.module.scss";

export default async function AdminServices({ searchParams }: {
  searchParams: Promise<{ id?: string; new?: string; saved?: string; anchor?: string; preview?: string; q?: string | string[] }>;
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

  if (query.new === "1" || query.id) {
    const [service, anchors] = await Promise.all([
      query.id ? db().service.findUnique({ where: { id: query.id } }) : null,
      getServiceAnchors(),
    ]);
    if (service?.kind === "draft" && query.preview === "1") {
      return <main className={site.content}>
        <p><Link href={`/admin/services?id=${service.id}${searchSuffix}`}>← К редактированию пункта каталога</Link></p>
        <p>Предпросмотр сохранённой версии страницы</p>
        <ServiceTemplate service={service} />
      </main>;
    }
    return <main className={`${site.content} ${styles.editorPage}`}>
      <Link href={listUrl}>{search ? "← К результатам поиска" : "← Все услуги"}</Link>
      <h1>{query.id ? "Редактирование пункта каталога" : "Новый пункт каталога"}</h1>
      {service?.kind === "draft" && <p><Link href={`/admin/services?id=${service.id}&preview=1${searchSuffix}`} target="_blank">
        Предпросмотр сохранённой страницы ↗
      </Link></p>}
      {query.id && !service ? <p>Пункт каталога не найден.</p> :
        <ServiceEditor key={service?.id ?? "new"} service={service} saved={query.saved === "1"} anchors={anchors} search={search} />}
    </main>;
  }

  const [services, hiddenSections] = await Promise.all([
    db().service.findMany({ orderBy: [{ position: "asc" }, { title: "asc" }] }),
    getHiddenServiceMenuSections(),
  ]);
  const words = searchWords(search);
  const matchingServices = search ? services.filter(({ title }) => {
    const text = normalizeSearchText(title);
    return words.length ? words.every(word => text.includes(word)) : text.includes(normalizeSearchText(search));
  }) : services;
  const sectionCheckbox = (category: string, subgroup: string, title: string) => <MenuVisibility
    target={{ category, subgroup }} title={title}
    checked={!hiddenSections.some(section => section.category === category && section.subgroup === subgroup)} />;
  return <main className={site.content}>
    <h1>Услуги</h1>
    <Link href="/admin/services?new=1">+ Добавить пункт каталога</Link>
    <p><Link href="/uslugi">Открыть каталог услуг ↗</Link></p>
    <p><Link href="/admin/services?anchor=1">+ Создать якорь</Link></p>
    <p>Галочки сохраняются сразу. Чтобы убрать услугу только из меню, снимите галочку «Показывать в меню». Если снять «Показывать в каталоге», услуга исчезнет из каталога и меню. Отдельная страница услуги останется доступна по прямой ссылке, но получит запрет на индексацию и исчезнет из карты сайта.</p>
    <p>Галочка у раздела или подраздела услуг управляет видимостью всех его пунктов в меню.</p>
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
      {categories.map(({ value, label }) => {
        const items = matchingServices.filter(service => service.category === value);
        if (search && !items.length) return null;
        const subgroups = value === "methods" ? [] : [...new Set(items.map(serviceCatalogGroup).filter(Boolean))];
        return <section key={value}>
          <h2>{label}</h2>
          {sectionCheckbox(value, "", label)}
          {subgroups.map(subgroup => <div className={styles.menuSubgroup} key={subgroup}>
            <strong>{subgroup}</strong>
            {sectionCheckbox(value, subgroup, subgroup)}
          </div>)}
          {items.length ? <ul>{items.map(service => <li key={service.id}>
            <Link href={`/admin/services?id=${service.id}${searchSuffix}`}>{service.title}</Link>
            <span>{service.published ? "Опубликовано" : "Черновик"} · {destinations.find(item => item.value === service.kind)?.label}</span>
            <MenuVisibility target={{ id: service.id, field: "showInCatalog" }} checked={service.showInCatalog} title={service.title} />
            <MenuVisibility target={{ id: service.id, field: "showInMenu" }} checked={service.showInMenu}
              title={service.title} disabled={!service.showInCatalog} />
            {service.published && serviceHref(service) && <Link href={serviceHref(service)!}>Открыть на сайте ↗</Link>}
          </li>)}</ul> : <p>Пока пусто.</p>}
        </section>;
      })}
    </div>
  </main>;
}
