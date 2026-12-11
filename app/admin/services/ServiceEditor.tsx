"use client";

import { useActionState, useState } from "react";
import type { Service } from "../../../generated/prisma/client";
import { catalogGroupNames } from "../../../lib/catalog-groups";
import { getServicePageDetails, serviceDetailFields, servicePath, serviceSeoDescriptionLimit, serviceSeoTitleLimit, serviceSpecialists, serviceSummaryLimit, serviceTemplates } from "../../../lib/service-options";
import site from "../../site.module.scss";
import { saveService } from "./actions";
import { getServiceBlocks } from "../../../lib/service-content";
import ServiceContentEditor from "./ServiceContentEditor";
import { categories, destinations, type AnchorOption, type ServiceState } from "./options";
import styles from "./services.module.scss";

export default function ServiceEditor({ service, saved, anchors, search }: {
  service: Service | null;
  saved: boolean;
  anchors: AnchorOption[];
  search: string;
}) {
  const [kind, setKind] = useState(service?.category === "methods" && service.kind !== "draft" ? "text" : service?.kind ?? "page");
  const [title, setTitle] = useState(service?.title ?? "");
  const [category, setCategory] = useState(service?.category ?? categories[0].value);
  const [href, setHref] = useState(service?.kind === "page" ? service.href ?? "" : "");
  const [anchor, setAnchor] = useState(service?.kind === "anchor" ? service.href ?? "" : "");
  const [slug, setSlug] = useState(service?.slug ?? "");
  const [seoTitle, setSeoTitle] = useState(service?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(service?.seoDescription ?? "");
  const [content, setContent] = useState(service?.content ?? "");
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState(service?.summary ?? "");
  const [audience, setAudience] = useState(service?.audience ?? "");
  const [process, setProcess] = useState(service?.process ?? "");
  const [specialist, setSpecialist] = useState(service?.specialist ?? "");
  const { automaticTemplate } = getServicePageDetails(null, specialist, category);
  const [pageDetails, setPageDetails] = useState(() => getServicePageDetails(service?.pageDetails, specialist, category));
  const [catalogGroup, setCatalogGroup] = useState(service?.catalogGroup ?? "");
  const isMethod = category === "methods";
  const [published, setPublished] = useState(service?.published ?? false);
  const [position, setPosition] = useState(String(service?.position ?? 0));
  const [state, action, pending] = useActionState(
    saveService.bind(null, service?.id ?? null, search),
    { saved } satisfies ServiceState,
  );

  return <form action={action} className={`${site.form} ${styles.editor}`}>
    <label>Название пункта каталога
      <input name="title" value={title} onChange={event => setTitle(event.target.value)} maxLength={160} required />
    </label>
    <label>Раздел услуг
      <select name="category" value={category} onChange={event => {
        setCategory(event.target.value);
        if (event.target.value === "methods" && kind !== "draft") setKind("text");
        else if (event.target.value === "formats" && !service) setKind("text");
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
        rows={3} maxLength={serviceSummaryLimit(category)} required={published && kind === "draft"} />
    </label>
    <label>Подраздел услуг
      <input name="catalogGroup" list="service-catalog-groups" value={catalogGroup}
        onChange={event => setCatalogGroup(event.target.value)} maxLength={120}
        aria-describedby="service-catalog-group-help" />
      <datalist id="service-catalog-groups">
        {catalogGroupNames[category]?.map(group => <option value={group} key={group} />)}
      </datalist>
      <small id="service-catalog-group-help">Оставьте пустым, чтобы разместить пункт вне подраздела.</small>
    </label>
    <label>Куда ведёт пункт
      <select name="kind" value={kind} onChange={event => setKind(event.target.value)}>
        {destinations.filter(item => isMethod ? ["text", "draft"].includes(item.value) : item.value !== "text" || category === "formats")
          .map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <label hidden={isMethod || kind !== "page"}>Адрес страницы
      <input name="href" value={href} onChange={event => setHref(event.target.value)}
        placeholder="/sections/individual-therapy" disabled={isMethod || kind !== "page"} required maxLength={500} />
    </label>
    <label hidden={isMethod || kind !== "anchor"}>Блок страницы, к которому ведёт ссылка
      <select name="anchor" value={anchor} onChange={event => setAnchor(event.target.value)} disabled={isMethod || kind !== "anchor"} required>
        <option value="">Выберите раздел</option>
        {anchors.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <fieldset hidden={kind !== "draft"} disabled={kind !== "draft"}>
      <legend>Адрес и SEO страницы</legend>
      <label>Адрес страницы (slug)
        <input name="slug" value={slug} onChange={event => setSlug(event.target.value)} pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          placeholder="neuropsychological-assessment" maxLength={100} required />
      </label>
      {slug && <p><code>{servicePath(slug)}</code></p>}
      <label>SEO-заголовок (title)
        <input name="seoTitle" value={seoTitle} onChange={event => setSeoTitle(event.target.value)} maxLength={serviceSeoTitleLimit} />
      </label>
      <label>SEO-описание (description)
        <textarea name="seoDescription" value={seoDescription} onChange={event => setSeoDescription(event.target.value)}
          rows={3} maxLength={serviceSeoDescriptionLimit} />
      </label>
      <p>Если SEO-поля пустые, сайт возьмёт название услуги и её краткое описание.</p>
    </fieldset>
    {isMethod && kind === "text" && <label>Описание метода для админки
      <textarea name="content" value={content} onChange={event => setContent(event.target.value)} rows={7} maxLength={40000} />
    </label>}
    <fieldset hidden={kind !== "draft"} disabled={kind !== "draft"}>
      <legend>Шаблон страницы услуги</legend>
      <label>Дизайн страницы
        <select name="template" value={pageDetails.selectedTemplate} onChange={event => {
          const selectedTemplate = serviceTemplates.find(item => item.value === event.target.value)?.value ?? "";
          setPageDetails(previous => ({ ...previous, selectedTemplate }));
        }}>
          <option value="">Автоматически · {serviceTemplates.find(item => item.value === automaticTemplate)?.label}</option>
          {serviceTemplates.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <ServiceContentEditor initial={getServiceBlocks(service?.pageDetails, service?.content ?? null)}
        active={kind === "draft"} onUploading={setUploading} />
      <label>Кому подходит
        <textarea name="audience" value={audience} onChange={event => setAudience(event.target.value)} rows={3} maxLength={2000} />
      </label>
      <label>Как проходит первая встреча
        <textarea name="process" value={process} onChange={event => setProcess(event.target.value)} rows={4} maxLength={4000} />
      </label>
      {serviceDetailFields.map(({ key, label, limit }) => {
        const props = {
          name: key,
          value: pageDetails.fields[key],
          maxLength: limit,
          onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const value = event.target.value;
            setPageDetails(previous => ({ ...previous, fields: { ...previous.fields, [key]: value } }));
          },
        };
        return <label key={key}>{label}
          {key === "preparation" ? <textarea {...props} rows={3} /> : <input {...props} />}
        </label>;
      })}
    </fieldset>
    <label>Порядок внутри раздела
      <input name="position" type="number" value={position} onChange={event => setPosition(event.target.value)} min={0} max={9999} required />
    </label>
    {(!isMethod || kind === "draft") && <label className={styles.publish}>
      <input name="published" type="checkbox" checked={published} onChange={event => setPublished(event.target.checked)} />
      Опубликовать в каталоге услуг
    </label>}
    {state.error && <p role="alert">{state.error}</p>}
    {state.saved && <p role="status">Пункт каталога сохранён.</p>}
    <button disabled={pending || uploading} type="submit">{pending ? "Сохраняем…" : "Сохранить пункт каталога"}</button>
  </form>;
}
