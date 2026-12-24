"use client";
import { notify } from "../Notifications";

import { useCreateArticleMutation, useSaveArticleMutation, useUploadArticleMediaMutation } from "../../../Redux/articlesApi";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { articleSlugLimit, articleSlugPattern, titleSlug } from "../../../lib/article-slug";
import { createClientId } from "../../../lib/client-id";
import { articleAuthorLimit, articleByline, articleTextColors, fonts, isArticleTextColor, mediaUrl, mediaTextLimit, photoLimit, photoTypes, seoTitleLimit, seoDescriptionLimit, validBlock, videoLimit, videoTypes, type ArticleMediaDetails, type Block } from "../../../lib/articles";
import ArticlePhotos from "../../../components/ArticlePhotos";
import { deleteArticle, unpublishArticle } from "./actions";
import styles from "./article-editor.module.scss";

const blockLabels = { text: "Текст", photo: "Фото", video: "Видео" } as const;

function errorMessage(error: unknown, fallback = "Не удалось сохранить данные.") {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "status" in error && error.status === 401) {
    return "Сессия закончилась. Войдите в админку в новой вкладке и повторите действие.";
  }
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data as { error?: string };
    if (data?.error) return data.error;
  }
  if (error && typeof error === "object" && "status" in error) {
    if (error.status === "FETCH_ERROR" || error.status === "TIMEOUT_ERROR") return "Проверьте соединение с сервером и повторите действие.";
  }
  return fallback;
}

export function CreateArticle() {
  const router = useRouter();
  const [createArticle] = useCreateArticleMutation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <>
    <button type="button" disabled={busy} onClick={async () => {
      setBusy(true);
      setError("");
      try {
        const { id } = await createArticle().unwrap();
        router.push(`/admin/articles?id=${id}`);
      } catch (error) {
        setError(errorMessage(error));
        setBusy(false);
      }
    }}>Создать статью</button>
    {error && <p role="alert">{error}</p>}
  </>;
}

type LinkTarget = { id: string; title: string };
type TextBlock = Extract<Block, { type: "text" }>;

function ArticleLinks({ block, targets, update }: {
  block: TextBlock;
  targets: LinkTarget[];
  update: (block: TextBlock) => void;
}) {
  const [text, setText] = useState("");
  const [targetId, setTargetId] = useState("");
  const [error, setError] = useState("");
  const links = block.links ?? [];

  function addLink() {
    const phrase = text.trim();
    if (!phrase || !block.text.includes(phrase)) {
      setError("Введите фрагмент, который точно совпадает с текстом блока.");
      return;
    }
    const next = { ...block, links: [...links, { text: phrase, articleId: targetId }] };
    if (!validBlock(next)) {
      setError("Фрагменты ссылок не должны пересекаться. Проверьте также, что все добавленные фрагменты есть в тексте.");
      return;
    }
    update(next);
    setText("");
    setTargetId("");
    setError("");
  }

  return <section className={styles.links} aria-label="Ссылки на статьи">
    <h4>Ссылки на статьи</h4>
    {links.length > 0 && <ul className={styles.linkList}>{links.map(link => {
      const target = targets.find(target => target.id === link.articleId);
      return <li key={link.text}>
        <span>«{link.text}» → {target?.title ?? "Статья недоступна"}</span>
        <button className={styles.danger} type="button" onClick={() => {
          update({ ...block, links: links.filter(item => item !== link) });
          setError("");
        }}>Удалить ссылку</button>
      </li>;
    })}</ul>}
    {!validBlock(block) && <p role="alert">Проверьте, что фрагменты ссылок есть в тексте и не пересекаются.</p>}
    {targets.length ? <>
      <div className={styles.columns}>
        <label>Текст ссылки<input value={text} onChange={event => { setText(event.target.value); setError(""); }} /></label>
        <label>Статья для перехода<select value={targetId} onChange={event => setTargetId(event.target.value)}>
          <option value="">Выберите статью</option>
          {targets.map(target => <option key={target.id} value={target.id}>{target.title}</option>)}
        </select></label>
      </div>
      <p className={styles.hint}>Если фраза повторяется, ссылкой станет первое совпадение в этом блоке.</p>
      <div className={styles.actions}><button type="button" disabled={!targetId || !text.trim()} onClick={addLink}>Добавить ссылку</button></div>
      {error && <p role="alert">{error}</p>}
    </> : <p>Для ссылки нужна другая опубликованная статья.</p>}
  </section>;
}

export default function ArticleEditor({ id, initial, categories, linkTargets }: { id: string; initial: { title: string; slug: string | null; author: string; blocks: Block[]; published: boolean; categoryIds: string[]; seoTitle: string; seoDescription: string }; categories: { id: string; name: string }[]; linkTargets: LinkTarget[] }) {
  const [saveArticle] = useSaveArticleMutation();
  const [uploadMedia] = useUploadArticleMediaMutation();
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug ?? "");
  const [author, setAuthor] = useState(articleByline(initial.blocks, initial.author) ?? "");
  const [seoTitle, setSeoTitle] = useState(initial.seoTitle);
  const [seoDescription, setSeoDescription] = useState(initial.seoDescription);
  const [categoryIds, setCategoryIds] = useState(initial.categoryIds);
  const [blocks, setBlocks] = useState(initial.blocks);
  const [published, setPublished] = useState(initial.published);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mediaStatus, setMediaStatus] = useState<{ id: string; error?: boolean; text: string }>();
  function add(type: Block["type"]) {
    const id = createClientId();
    setBlocks([...blocks, type === "text" ? { id, type, text: "", heading: false, font: fonts[0], color: articleTextColors[0].value, size: 18 } : { id, type, files: [] }]);
  }
  function update(block: Block) {
    setBlocks(current => current.map(item => item.id === block.id ? block : item));
  }
  function move(index: number, step: number) {
    const reordered = [...blocks];
    [reordered[index], reordered[index + step]] = [reordered[index + step], reordered[index]];
    setBlocks(reordered);
  }
  async function run(work: () => Promise<void>, onError = (error: unknown) => {
    const message = errorMessage(error);
    setError(message);
    notify(message, true);
  }) {
    setBusy(true);
    setError("");
    try { await work(); }
    catch (error) { onError(error); }
    finally { setBusy(false); }
  }
  function save(nextPublished: boolean) {
    void run(async () => {
      if (blocks.some(block => block.type === "text" && !validBlock(block))) {
        throw new Error("Проверьте текстовые блоки и фрагменты ссылок перед сохранением.");
      }
      const saved = await saveArticle({ id, title, slug, author, blocks, published: nextPublished, categoryIds, seoTitle, seoDescription }).unwrap();
      setSlug(saved.slug ?? "");
      setPublished(nextPublished);
      notify(nextPublished ? "Статья опубликована." : "Черновик сохранён.");
    });
  }
  function upload(block: Extract<Block, { files: string[] }>, selected: File[]) {
    setMediaStatus({ id: block.id, text: "Загружаем файлы…" });
    void run(async () => {
      const photo = block.type === "photo";
      let current = { ...block };
      const types = Object.entries(photo ? photoTypes : videoTypes);
      const limit = photo ? photoLimit : videoLimit;
      const uploads = selected.map(file => {
        if (!file.size) throw new Error(`Файл «${file.name}» пуст.`);
        if (file.size > limit) throw new Error(`Файл «${file.name}» больше ${photo ? "300 КБ" : "50 МБ"}.`);
        const contentType = file.type || types.find(([extension]) => file.name.toLowerCase().endsWith(`.${extension}`))?.[1];
        if (!contentType || !types.some(([, mime]) => mime === contentType)) {
          throw new Error(photo ? "Выберите фото в формате JPG, PNG, WebP или GIF." : "Выберите видео в формате MP4 или WebM.");
        }
        return { file, contentType };
      });
      for (const item of uploads) {
        const { file } = await uploadMedia({ id, ...item }).unwrap();
        current = photo ? { ...current, files: [...current.files, file] }
          : { ...current, files: [file], details: undefined };
        update(current);
      }
      setMediaStatus({ id: block.id, text: "Файлы загружены. Сохраните статью, чтобы изменения остались в редакторе." });
    }, error => setMediaStatus({ id: block.id, error: true, text: errorMessage(error, "Не удалось загрузить файл. Попробуйте ещё раз.") }));
  }
  return <section className={styles.editor} aria-label="Редактор статьи">
    <fieldset className={styles.editorFields} disabled={busy} aria-label="Поля статьи">
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2>Основное</h2>
          <span className={styles.status}>{published ? "Опубликована" : "Черновик"}</span>
        </div>
        <div className={styles.columns}>
          <label>Название статьи<input value={title} onChange={event => setTitle(event.target.value)} /></label>
          <label>Адрес статьи (slug)
            <input value={slug} maxLength={articleSlugLimit} pattern={articleSlugPattern}
              autoCorrect="off" autoCapitalize="none" spellCheck={false}
              placeholder={title.trim() ? titleSlug(title) : "nazvanie-stati"}
              onChange={event => setSlug(event.target.value)} />
            <small>Латинские буквы, цифры и дефисы. Старый адрес продолжит работать после сохранения.</small>
          </label>
          <label>Автор<input value={author} maxLength={articleAuthorLimit} onChange={event => setAuthor(event.target.value)} /></label>
        </div>
        <fieldset className={styles.categoryPicker}>
          <legend>Категории · выбрано {categoryIds.length}</legend>
          {categories.length === 0 && <p>Добавьте категории на странице «Статьи».</p>}
          {categories.map(({ id, name }) => <label key={id}>
            <input type="checkbox" checked={categoryIds.includes(id)} onChange={event => {
              const checked = event.target.checked;
              setCategoryIds(ids => checked ? [...ids, id] : ids.filter(value => value !== id));
            }} />
            {name}
          </label>)}
        </fieldset>
      </section>
      <section className={styles.panel}>
        <h2>SEO и превью ссылки</h2>
        <p className={styles.hint}>Если поля пустые, используются название статьи и фрагмент её текста.</p>
        <label>SEO-заголовок<input value={seoTitle} maxLength={seoTitleLimit} onChange={event => setSeoTitle(event.target.value)} /></label>
        <label>SEO-описание<textarea value={seoDescription} maxLength={seoDescriptionLimit} rows={3} onChange={event => setSeoDescription(event.target.value)} /></label>
      </section>
      <section className={styles.content} aria-label="Содержимое статьи">
        <h2>Содержимое статьи</h2>
        {blocks.map((block, index) => <section key={block.id} className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3>{blockLabels[block.type]}</h3>
            <div className={styles.actions}>
              <button type="button" disabled={index === 0} onClick={() => move(index, -1)}>Выше</button>
              <button type="button" disabled={index === blocks.length - 1} onClick={() => move(index, 1)}>Ниже</button>
              <button className={styles.danger} type="button" onClick={() => setBlocks(blocks.filter(item => item.id !== block.id))}>Удалить блок</button>
            </div>
          </div>
          {block.type === "text" ? <>
            <div className={styles.textSettings}>
              <label>Оформление<select value={block.heading ? "heading" : "text"} onChange={event => update({ ...block, heading: event.target.value === "heading" })}>
                <option value="text">Обычный текст</option><option value="heading">Заголовок</option>
              </select></label>
              <label>Шрифт<select value={block.font} onChange={event => update({ ...block, font: event.target.value })}>
                {fonts.map(font => <option key={font}>{font}</option>)}
              </select></label>
              <label>Размер букв<select value={block.size} onChange={event => update({ ...block, size: Number(event.target.value) })}>
                {Array.from({ length: 43 }, (_, index) => 12 + index * 2).map(size => <option key={size} value={size}>{size} пикс.</option>)}
              </select></label>
              <label>Цвет текста
                <select value={block.color.toLowerCase()} onChange={event => update({ ...block, color: event.target.value })}>
                  {!isArticleTextColor(block.color) && <option value={block.color.toLowerCase()} disabled>Прежний цвет ({block.color})</option>}
                  {articleTextColors.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
            </div>
            <label>Текст блока<textarea rows={5} value={block.text} style={{ fontFamily: block.font, color: block.color, fontSize: block.size, fontWeight: block.heading ? 700 : 400 }} onChange={event => update({ ...block, text: event.target.value })} /></label>
            <ArticleLinks block={block} targets={linkTargets} update={update} />
          </> : <>
            <label>{block.type === "photo" ? "Загрузить фото до 300 КБ каждое" : "Загрузить видео до 50 МБ"}
              <input type="file" multiple={block.type === "photo"} accept={Object.values(block.type === "photo" ? photoTypes : videoTypes).join(",")} onChange={event => {
                const selected = Array.from(event.target.files ?? []);
                event.target.value = "";
                if (selected.length) upload(block, selected);
              }} />
            </label>
            {mediaStatus?.id === block.id && <p className={styles.hint} role={mediaStatus.error ? "alert" : "status"}>{mediaStatus.text}</p>}
            {block.type === "photo" ? <ArticlePhotos id={id} files={block.files} details={block.details} admin /> :
              block.files[0] && <video src={mediaUrl(id, block.files[0], true)} controls preload="metadata" style={{ maxWidth: "100%" }} />}
            {block.files.map((file, index) => {
              const details = block.details?.[file];
              const setDetails = (patch: ArticleMediaDetails[string]) => {
                update({ ...block, details: { ...block.details, [file]: { ...details, ...patch } } });
              };
              return <div key={file} className={styles.mediaDetails}>
                {block.type === "photo" ? (
                  <label>Альтернативный текст для фото {index + 1}<input value={details?.alt ?? ""} maxLength={mediaTextLimit} onChange={event => setDetails({ alt: event.target.value })} /></label>
                ) : <>
                  <label>Название видео<input value={details?.title ?? ""} maxLength={mediaTextLimit} onChange={event => setDetails({ title: event.target.value })} /></label>
                  <label>Описание видео<textarea value={details?.description ?? ""} maxLength={mediaTextLimit} onChange={event => setDetails({ description: event.target.value })} /></label>
                </>}
                <button className={styles.danger} type="button" onClick={() => {
                  const remaining = { ...block.details };
                  delete remaining[file];
                  update({ ...block, details: remaining, files: block.files.filter(item => item !== file) });
                }}>{block.type === "photo" ? `Удалить фото ${index + 1}` : "Удалить видео"}</button>
              </div>;
            })}
          </>}
        </section>)}
        <div className={styles.actions}>{(["text", "photo", "video"] as const).map(type =>
          <button key={type} type="button" onClick={() => add(type)}>Добавить {blockLabels[type].toLowerCase()}</button>)}</div>
      </section>
      <section className={styles.panel}>
        <h2>Публикация</h2>
        <div className={styles.actions}>
          <button type="button" onClick={() => save(false)}>Сохранить черновик</button>
          <button className={styles.primary} type="button" onClick={() => save(true)}>Опубликовать статью</button>
          {published && <button type="button" onClick={() => void run(async () => {
            if (!await unpublishArticle(id)) throw new Error("Статья не найдена.");
            setPublished(false);
            notify("Статья снята с публикации.");
          })}>Снять с публикации</button>}
        </div>
        <details>
          <summary>Удалить статью</summary>
          <form className={styles.deleteForm} action={deleteArticle.bind(null, id)}>
            <p>Статья будет удалена окончательно.</p>
            <button className={styles.danger} type="submit">Подтвердить удаление</button>
          </form>
        </details>
      </section>
    </fieldset>
    {busy && <p role="status">Подождите…</p>}
    {error && <p role="alert">{error}</p>}
    {published && <a href={`/articles/${id}`}>Открыть опубликованную статью</a>}
  </section>;
}
