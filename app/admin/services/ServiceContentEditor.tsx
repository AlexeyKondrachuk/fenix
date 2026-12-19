"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { uploadAdminPhoto, validateAdminPhoto } from "../../../lib/admin-photo-upload";
import { fontSizes, serviceBlockAppearance, serviceBlockBackgrounds, serviceBlockFonts, serviceBlockLabels, servicePhotoUrl, type ServiceBlock } from "../../../lib/service-content";
import blockStyles from "../../styles/ServiceBlock.module.scss";
import styles from "./services.module.scss";

const blockTypes = ["h2", "h3", "list", "paragraph", "photo"] as const;
const addBlockLabels = {
  h2: "Добавить заголовок",
  h3: "Добавить подзаголовок",
  list: "Добавить список",
  paragraph: "Добавить абзац",
  photo: "Добавить фото",
};

export default function ServiceContentEditor({ blocks, setBlocks, active, onUploading }: {
  blocks: ServiceBlock[];
  setBlocks: Dispatch<SetStateAction<ServiceBlock[]>>;
  active: boolean;
  onUploading: (uploading: boolean) => void;
}) {
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState("");

  function update(id: string, patch: Partial<ServiceBlock>) {
    setBlocks(current => current.map(block => block.id === id ? { ...block, ...patch } : block));
  }

  function move(index: number, step: number) {
    setBlocks(current => {
      const next = [...current];
      [next[index], next[index + step]] = [next[index + step], next[index]];
      return next;
    });
  }

  async function upload(id: string, file: File) {
    setUploading(id);
    onUploading(true);
    setError("");
    try {
      validateAdminPhoto(file);
      update(id, { value: await uploadAdminPhoto("services", file) });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось загрузить фото.");
    } finally {
      setUploading(null);
      onUploading(false);
    }
  }

  return <fieldset hidden={!active} disabled={!active}>
    <legend>Содержание страницы</legend>
    <input type="hidden" name="contentBlocks" value={JSON.stringify(blocks)} />
    {blocks.map((block, index) => {
      const appearance = { className: blockStyles.block, ...serviceBlockAppearance(block) };
      const bold = block.bold ?? (block.type === "h2" || block.type === "h3");
      return <fieldset key={block.id}>
        <legend>{serviceBlockLabels[block.type]}</legend>
        <div className={styles.blockControls}>
          <button type="button" disabled={index === 0} onClick={() => move(index, -1)}>Выше</button>
          <button type="button" disabled={index === blocks.length - 1} onClick={() => move(index, 1)}>Ниже</button>
          <button type="button" disabled={uploading === block.id} onClick={() => setBlocks(current => current.filter(item => item.id !== block.id))}>Удалить блок</button>
        </div>
        {block.type !== "photo" && <div className={styles.blockControls}>
          <label>Шрифт
            <select value={block.font ?? ""} onChange={event => update(block.id, {
              font: (event.target.value || undefined) as ServiceBlock["font"],
            })}>
              <option value="">По умолчанию</option>
              {Object.entries(serviceBlockFonts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label>Размер шрифта
            <select value={block.size ?? ""} onChange={event => update(block.id, { size: Number(event.target.value) || undefined })}>
              <option value="">По умолчанию</option>
              {fontSizes.map(size => <option key={size} value={size}>{size} px</option>)}
            </select>
          </label>
          <div className={styles.emphasis}>
            <button type="button" aria-pressed={bold} onClick={() => update(block.id, { bold: !bold })}><b>Жирный</b></button>
            <button type="button" aria-pressed={!!block.italic} onClick={() => update(block.id, { italic: !block.italic })}><i>Курсив</i></button>
          </div>
          {block.type === "list" && <label>Вид списка
            <select value={block.ordered ? "numbers" : "dots"} onChange={event => update(block.id, { ordered: event.target.value === "numbers" })}>
              <option value="dots">• Маркированный</option>
              <option value="numbers">1. Нумерованный</option>
            </select>
          </label>}
          <div role="group" aria-label="Фон" className={styles.palette}>
            <span>Фон</span>
            {Object.entries(serviceBlockBackgrounds).map(([value, label]) =>
              <button key={value} type="button" className={blockStyles.block} data-background={value}
                title={label} aria-label={label} aria-pressed={(block.background ?? "none") === value}
                onClick={() => update(block.id, { background: value === "none" ? undefined : value as ServiceBlock["background"] })}>
                {value === "none" ? "∅" : (block.background === value ? "✓" : "")}
              </button>)}
          </div>
        </div>}
        {block.type === "photo" ? <>
          {block.value && <img className={styles.blockPhoto} src={servicePhotoUrl(block.value)} alt={block.alt ?? ""} />}
          <label>Фото до 10 МБ
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={!!uploading} required={!block.value && !uploading}
              onChange={event => {
                const file = event.currentTarget.files?.[0];
                if (file) void upload(block.id, file);
              }} />
          </label>
          <label>Описание фото
            <input value={block.alt ?? ""} maxLength={300} onChange={event => update(block.id, { alt: event.target.value })} />
          </label>
        </> : block.type === "h2" || block.type === "h3" ? <label>Текст заголовка
          <input {...appearance} required value={block.value} maxLength={300} onChange={event => update(block.id, { value: event.target.value })} />
        </label> : <label>{block.type === "list" ? "Пункты списка, каждый с новой строки" : "Текст"}
          <textarea {...appearance} required rows={block.type === "paragraph" ? 4 : 6} value={block.value} maxLength={40000}
            onChange={event => update(block.id, { value: event.target.value })} />
        </label>}
      </fieldset>;
    })}
    {uploading && <p role="status">Загружаем фото…</p>}
    {error && <p role="alert">{error}</p>}
    <div className={styles.blockControls}>
      {blockTypes.map(type => <button type="button" key={type} onClick={() => {
        const id = crypto.randomUUID();
        setBlocks(current => [...current, { id, type, value: "" }]);
      }}>{addBlockLabels[type]}</button>)}
    </div>
  </fieldset>;
}
