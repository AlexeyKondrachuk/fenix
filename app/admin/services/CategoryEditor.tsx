"use client";

import ServiceContentEditor from "./ServiceContentEditor";
import { categoryBlocks, type ServiceBlock } from "../../../lib/service-content";
import { serviceSeoTitleLimit, serviceSeoDescriptionLimit } from "../../../lib/service-options";
import { useActionState, useState } from "react";
import type { ServiceCategory } from "../../../generated/prisma/client";
import { useSaveNotice } from "../Notifications";
import { saveCategory } from "./actions";
import site from "../../site.module.scss";
import styles from "./services.module.scss";

export default function CategoryEditor({ category, siblings }: {
  category: ServiceCategory | null;
  siblings: string[];
}) {
  const [state, action, pending] = useActionState(saveCategory.bind(null, category?.slug ?? null), {});
  const [blocks, setBlocks] = useState<ServiceBlock[]>(() => category ? categoryBlocks(category) : []);
  const [uploading, setUploading] = useState(false);
  useSaveNotice(state);
  return <form action={action} className={`${site.form} ${styles.editor}`}>
    <label>Название категории
      <input name="title" defaultValue={category?.title} maxLength={120} required />
    </label>
    {category ? <p>Адрес страницы <code>/uslugi/category/{category.slug}</code></p> :
      <label>Адрес после /uslugi/category/
        <input name="slug" required maxLength={100} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="new-category" />
      </label>}
    {(!category || category.section === "adult") && <label>Место среди категорий для взрослых
      <select name="position" defaultValue={category?.position ?? siblings.length + 1}>
        {siblings.map((title, i) => <option key={title} value={i + 1}>{i + 1}. Перед «{title}»</option>)}
        <option value={siblings.length + 1}>{siblings.length + 1}. В конце</option>
      </select>
    </label>}
    <fieldset>
      <legend>SEO страницы категории</legend>
      <label>SEO-заголовок (title)
        <input name="seoTitle" defaultValue={category?.seoTitle} maxLength={serviceSeoTitleLimit} />
      </label>
      <label>SEO-описание (description)
        <textarea name="seoDescription" defaultValue={category?.seoDescription} rows={3} maxLength={serviceSeoDescriptionLimit} />
      </label>
      <small>Если оставить поля пустыми, сайт возьмёт название категории и начало текста страницы.</small>
    </fieldset>
    <ServiceContentEditor blocks={blocks} setBlocks={setBlocks} active onUploading={setUploading} />
    <p>Под описанием автоматически появятся опубликованные услуги. Без отдельной страницы категория останется заголовком в меню и каталоге, если в ней есть опубликованные услуги.</p>
    {state.error && <p role="alert">{state.error}</p>}
    <div className={styles.actions}>
      <button type="submit" name="intent" value={category?.published ? "publish" : "draft"} disabled={pending || uploading} className={category?.published ? undefined : styles.secondary}>
        {category?.published ? "Сохранить изменения" : "Сохранить черновик"}
      </button>
      <button type="submit" name="intent" value={category?.published ? "draft" : "publish"} disabled={pending || uploading} className={category?.published ? styles.secondary : undefined}>
        {category?.published ? "Снять страницу с публикации" : "Опубликовать страницу"}
      </button>
    </div>
  </form>;
}
