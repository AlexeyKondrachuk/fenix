"use client";

import { useActionState, useState } from "react";
import type { Service } from "../../../generated/prisma/client";
import { servicePath, serviceSpecialists } from "../../../lib/service-options";
import site from "../../site.module.scss";
import { saveService } from "./actions";
import { categories, destinations, type AnchorOption, type ServiceState } from "./options";
import styles from "./services.module.scss";

export default function ServiceEditor({ service, saved, anchors }: {
  service: Service | null;
  saved: boolean;
  anchors: AnchorOption[];
}) {
  const [kind, setKind] = useState(service?.kind ?? "page");
  const [title, setTitle] = useState(service?.title ?? "");
  const [category, setCategory] = useState(service?.category ?? categories[0].value);
  const [href, setHref] = useState(service?.kind === "page" ? service.href ?? "" : "");
  const [anchor, setAnchor] = useState(service?.kind === "anchor" ? service.href ?? "" : "");
  const [slug, setSlug] = useState(service?.slug ?? "");
  const [content, setContent] = useState(service?.content ?? "");
  const [summary, setSummary] = useState(service?.summary ?? "");
  const [audience, setAudience] = useState(service?.audience ?? "");
  const [process, setProcess] = useState(service?.process ?? "");
  const [specialist, setSpecialist] = useState(service?.specialist ?? "");
  const [catalogGroup, setCatalogGroup] = useState(service?.catalogGroup ?? "");
  const isMethod = category === "methods";
  const [published, setPublished] = useState(service?.published ?? false);
  const [position, setPosition] = useState(String(service?.position ?? 0));
  const [state, action, pending] = useActionState(
    saveService.bind(null, service?.id ?? null),
    { saved } satisfies ServiceState,
  );

  return <form action={action} className={`${site.form} ${styles.editor}`}>
    <label>Название услуги
      <input name="title" value={title} onChange={event => setTitle(event.target.value)} maxLength={160} required />
    </label>
    <label>Раздел каталога
      <select name="category" value={category} onChange={event => {
        setCategory(event.target.value);
        if (event.target.value === "formats" && !service) setKind("text");
        else if (event.target.value !== "methods" && event.target.value !== "formats" && kind === "text") setKind("draft");
      }}>
        {categories.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <label>Специалист
      <select name="specialist" value={specialist} onChange={event => setSpecialist(event.target.value)}>
        <option value="">Не привязывать к специалисту</option>
        {serviceSpecialists.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <label>Краткое описание для каталога
      <textarea name="summary" value={summary} onChange={event => setSummary(event.target.value)}
        rows={3} maxLength={300} required={published && kind === "draft"} />
    </label>
    <label hidden={isMethod}>Подраздел каталога
      <input name="catalogGroup" value={catalogGroup} onChange={event => setCatalogGroup(event.target.value)} maxLength={120} />
    </label>
    <label hidden={isMethod}>Куда ведёт пункт
      <select name="kind" value={kind} onChange={event => setKind(event.target.value)}>
        {destinations.filter(item => item.value !== "text" || isMethod || category === "formats")
          .map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <label hidden={isMethod || kind !== "page"}>Адрес страницы
      <input name="href" value={href} onChange={event => setHref(event.target.value)}
        placeholder="/sections/individual-therapy" disabled={isMethod || kind !== "page"} required maxLength={500} />
    </label>
    <label hidden={isMethod || kind !== "anchor"}>Раздел страницы
      <select name="anchor" value={anchor} onChange={event => setAnchor(event.target.value)} disabled={isMethod || kind !== "anchor"} required>
        <option value="">Выберите раздел</option>
        {anchors.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    {isMethod && <label>Описание метода для админки
      <textarea name="content" value={content} onChange={event => setContent(event.target.value)} rows={7} maxLength={40000} />
    </label>}
    <fieldset hidden={isMethod || kind !== "draft"} disabled={isMethod || kind !== "draft"}>
      <legend>Шаблон страницы услуги</legend>
      <label>Адрес страницы латиницей
        <input name="slug" value={slug} onChange={event => setSlug(event.target.value)} pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          placeholder="neuropsychological-assessment" maxLength={100} required />
      </label>
      {slug && <p><code>{servicePath(slug)}</code></p>}
      <label>Об услуге
        <textarea name="content" value={content} onChange={event => setContent(event.target.value)}
          rows={7} maxLength={40000} required={published && kind === "draft"} />
      </label>
      <label>Кому подходит
        <textarea name="audience" value={audience} onChange={event => setAudience(event.target.value)} rows={3} maxLength={2000} />
      </label>
      <label>Как проходит
        <textarea name="process" value={process} onChange={event => setProcess(event.target.value)} rows={4} maxLength={4000} />
      </label>
    </fieldset>
    <label>Порядок внутри раздела
      <input name="position" type="number" value={position} onChange={event => setPosition(event.target.value)} min={0} max={9999} required />
    </label>
    {!isMethod && <label className={styles.publish}>
      <input name="published" type="checkbox" checked={published} onChange={event => setPublished(event.target.checked)} />
      Опубликовать в каталоге услуг
    </label>}
    {state.error && <p role="alert">{state.error}</p>}
    {state.saved && <p role="status">Услуга сохранена.</p>}
    <button disabled={pending} type="submit">{pending ? "Сохраняем…" : "Сохранить услугу"}</button>
  </form>;
}
