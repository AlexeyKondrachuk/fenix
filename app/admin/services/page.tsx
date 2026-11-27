import Link from "next/link";
import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { serviceHref } from "../../../lib/services";
import site from "../../site.module.scss";
import { categories, destinations } from "./options";
import ServiceEditor from "./ServiceEditor";
import AnchorEditor from "./AnchorEditor";
import { getServiceAnchors } from "./anchors";
import styles from "./services.module.scss";

export default async function AdminServices({ searchParams }: {
  searchParams: Promise<{ id?: string; new?: string; saved?: string; anchor?: string }>;
}) {
  if (!await authorized()) redirect("/admin");
  const query = await searchParams;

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
    return <main className={site.content}>
      <Link href="/admin/services">← Все услуги</Link>
      <h1>{query.id ? "Редактирование услуги" : "Новая услуга"}</h1>
      {query.id && !service ? <p>Услуга не найдена.</p> :
        <ServiceEditor key={service?.id ?? "new"} service={service} saved={query.saved === "1"} anchors={anchors} />}
    </main>;
  }

  const services = await db().service.findMany({ orderBy: [{ position: "asc" }, { title: "asc" }] });
  return <main className={site.content}>
    <h1>Услуги</h1>
    <Link href="/admin/services?new=1">+ Добавить услугу</Link>
    <p><Link href="/uslugi">Открыть каталог услуг ↗</Link></p>
    <p><Link href="/admin/services?anchor=1">+ Создать якорь</Link></p>
    <p>Пункты с отметкой «Опубликовать» появятся в каталоге. Черновики доступны в админке.</p>
    <div className={styles.groups}>
      {categories.map(({ value, label }) => {
        const items = services.filter(service => service.category === value);
        return <section key={value}>
          <h2>{label}</h2>
          {items.length ? <ul>{items.map(service => <li key={service.id}>
            <Link href={`/admin/services?id=${service.id}`}>{service.title}</Link>
            <span>{service.published ? "Опубликовано" : "Черновик"} · {destinations.find(item => item.value === service.kind)?.label}</span>
            {service.published && serviceHref(service) && <Link href={serviceHref(service)!}>Открыть на сайте ↗</Link>}
          </li>)}</ul> : <p>Пока пусто.</p>}
        </section>;
      })}
    </div>
  </main>;
}
