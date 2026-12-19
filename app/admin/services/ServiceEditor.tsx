"use client";
import { useSaveNotice } from "../Notifications";

import { useActionState, useState } from "react";
import type { Service } from "../../../generated/prisma/client";
import { getServicePageDetails, servicePath, serviceSeoDescriptionLimit, serviceSeoTitleLimit, serviceSpecialists, serviceSummaryLimit, serviceTemplates } from "../../../lib/service-options";
import site from "../../site.module.scss";
import { saveService } from "./actions";
import { getServiceBlocks } from "../../../lib/service-content";
import ServiceContentEditor from "./ServiceContentEditor";
import { categories, destinations, type AnchorOption, type ServiceState } from "./options";
import styles from "./services.module.scss";

export default function ServiceEditor({ service, redirects, anchors, search, groups, entries }: {
  service: Service | null;
  redirects: string[];
  groups: { section: string; title: string }[];
  entries: Pick<Service, "category" | "catalogGroup" | "title" | "id" | "position">[];
  anchors: AnchorOption[];
  search: string;
}) {
  const [kind, setKind] = useState(service?.kind === "empty" ? "draft" : service?.category === "methods" && service.kind !== "draft" ? "text" : service?.kind ?? "draft");
  const [title, setTitle] = useState(service?.title ?? "");
  const [category, setCategory] = useState(service?.category ?? categories[0].value);
  const [href, setHref] = useState(service?.kind === "page" ? service.href ?? "" : "");
  const [anchor, setAnchor] = useState(service?.kind === "anchor" ? service.href ?? "" : "");
  const [slug, setSlug] = useState(service?.slug ?? "");
  const [seoTitle, setSeoTitle] = useState(service?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(service?.seoDescription ?? "");
  const [content, setContent] = useState(service?.content ?? "");
  const [blocks, setBlocks] = useState(() => getServiceBlocks(service?.pageDetails, service?.content ?? null));
  const [blocksEdited, setBlocksEdited] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState(service?.summary ?? "");
  const [specialist, setSpecialist] = useState(service?.specialist ?? "");
  const { automaticTemplate } = getServicePageDetails(null, specialist, category);
  const [pageDetails, setPageDetails] = useState(() => getServicePageDetails(service?.pageDetails, specialist, category));
  const [catalogGroup, setCatalogGroup] = useState(service?.catalogGroup === "__archive__" ? "" : service?.catalogGroup ?? "");
  const isMethod = category === "methods";
  const siblings = entries.filter(item => item.category === category && item.catalogGroup === catalogGroup && item.id !== service?.id);
  const sameGroup = service?.category === category && service.catalogGroup === catalogGroup;
  const [state, action, pending] = useActionState(
    saveService.bind(null, service?.id ?? null, search),
    {} satisfies ServiceState,
  );
  useSaveNotice(state);

  return <form action={action} className={`${site.form} ${styles.editor}`}>
    <label>{isMethod ? "Название метода" : "Название пункта каталога"}
      <input name="title" value={title} onChange={event => setTitle(event.target.value)} maxLength={160} required />
    </label>
    <label>Раздел услуг
      <select name="category" value={category} onChange={event => {
        setCategory(event.target.value);
        if (event.target.value === "methods" && kind !== "draft") setKind("text");
        setCatalogGroup("");
        if (event.target.value !== "methods" && event.target.value !== "formats" && kind === "text") setKind("draft");
      }}>
        {categories.map(({ value, label }) => <option key={value} value={value}>{groups.find(group => group.section === value && value !== "adult")?.title ?? label}</option>)}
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
        rows={3} maxLength={serviceSummaryLimit(category)} />
    </label>
    {category === "adult" && <label>Категория
      <select name="catalogGroup" value={catalogGroup} onChange={event => setCatalogGroup(event.target.value)}>
        <option value="">Без категории</option>
        {groups.filter(group => group.section === "adult").map(group => <option key={group.title}>{group.title}</option>)}
      </select>
    </label>}
    <label>{isMethod ? "Описание метода" : "Куда ведёт пункт"}
      <select name="kind" value={kind} onChange={event => setKind(event.target.value)}>
        {destinations.filter(item => isMethod ? ["text", "draft"].includes(item.value) : item.value !== "text" || category === "formats")
          .map(({ value, label }) => <option key={value} value={value}>
            {isMethod ? (value === "draft" ? "Страница метода" : "Только для админки") : label}
          </option>)}
      </select>
    </label>
    {isMethod && kind === "text" && <p>Чтобы опубликовать метод, выберите «Страница метода». {blocksEdited && blocks.length ? "В редакторе уже есть блоки. Они сохранятся при переключении." : "Описание перейдёт в содержание страницы."}</p>}
    {category === "formats" && kind === "draft" && service?.kind === "page" &&
      <p>После публикации ссылка на этот формат будет открывать новую страницу услуги вместо прежнего адреса.</p>}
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
    {redirects.length > 0 && <aside id="redirect-warning" className={styles.redirectWarning} role="note">
      <strong>На эту услугу настроено перенаправление</strong>
      {redirects.map(url => <code key={url}>{url}</code>)}
      <p>Если изменить URL, поисковые системы могут убрать старый адрес из индекса.
        Новый адрес появится в поиске только после повторной индексации.</p>
    </aside>}
    <fieldset hidden={kind !== "draft"} disabled={kind !== "draft"}>
      <legend>Адрес и SEO страницы</legend>
      <label>Адрес страницы (slug)
        <input name="slug" aria-describedby={redirects.length ? "redirect-warning" : undefined} value={slug} onChange={event => setSlug(event.target.value)} pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          placeholder="neuropsychological-assessment" maxLength={100} />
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
      <textarea name="content" value={content} onChange={event => {
        const next = event.target.value;
        setContent(next);
        if (!blocksEdited || !blocks.length) {
          setBlocks(getServiceBlocks(null, next || null));
        }
      }} rows={7} maxLength={40000} />
    </label>}
    <fieldset hidden={kind !== "draft"} disabled={kind !== "draft"}>
      <legend>{isMethod ? "Страница метода" : "Шаблон страницы услуги"}</legend>
      {isMethod && <p>После публикации метод останется в разделе «Методы и подходы». По нажатию на название откроется полное описание.</p>}
      <label>Дизайн страницы
        <select name="template" value={pageDetails.selectedTemplate} onChange={event => {
          const selectedTemplate = serviceTemplates.find(item => item.value === event.target.value)?.value ?? "";
          setPageDetails(previous => ({ ...previous, selectedTemplate }));
        }}>
          <option value="">Автоматически · {serviceTemplates.find(item => item.value === automaticTemplate)?.label}</option>
          {serviceTemplates.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <ServiceContentEditor blocks={blocks} setBlocks={change => {
        setBlocksEdited(true);
        setBlocks(change);
      }}
        active={kind === "draft"} onUploading={setUploading} />
    </fieldset>
    <label>Место в категории
      <select key={JSON.stringify([category, catalogGroup, service?.position])} name="position"
        defaultValue={sameGroup ? service.position : siblings.length + 1}>
        {siblings.map((item, index) => <option key={item.id} value={index + 1}>{index + 1}. Перед «{item.title}»</option>)}
        <option value={siblings.length + 1}>{siblings.length + 1}. {siblings.length ? "В конце" : "Первая услуга"}</option>
      </select>
      <small>Порядок учитывает черновики. На сайте видны только опубликованные услуги.</small>
    </label>
    {state.error && <p role="alert">{state.error}</p>}
    <p className={service?.published ? styles.live : styles.draft}>
      {service?.published ? "Опубликовано в меню и каталоге" : "Не опубликовано"}
    </p>
    <div className={styles.actions}>
      <button className={service?.published ? undefined : styles.secondary} disabled={pending || uploading}
        name="intent" value={service?.published ? "publish" : "draft"} type="submit">
        {service?.published ? "Сохранить изменения" : "Сохранить черновик"}
      </button>
      {(!isMethod || kind === "draft") && <button className={service?.published ? styles.secondary : undefined}
        disabled={pending || uploading} name="intent" value={service?.published ? "draft" : "publish"} type="submit">
        {service?.published ? "Снять с публикации" : "Опубликовать"}
      </button>}
    </div>
  </form>;
}
