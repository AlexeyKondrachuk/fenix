"use client";

import { useState } from "react";
import { uploadAdminPhoto, validateAdminPhoto } from "../../../lib/admin-photo-upload";
import { serviceBlockBackgrounds, serviceBlockFonts, serviceBlockLabels, servicePhotoUrl, type ServiceBlock } from "../../../lib/service-content";
import blockStyles from "../../styles/ServiceBlock.module.scss";
import styles from "./services.module.scss";

const blockTypes = ["h2", "h3", "list", "paragraph", "photo"] as const;
const addBlockLabels = {
  h2: "Добавить заголовок",
  h3: "Добавить подзаголовок",
  list: "Добавить маркированный список",
  paragraph: "Добавить абзац",
  photo: "Добавить фото",
};

export default function ServiceContentEditor({ initial, active, onUploading }: {
  initial: ServiceBlock[];
  active: boolean;
  onUploading: (uploading: boolean) => void;
}) {
  const [blocks, setBlocks] = useState(initial);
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
      const appearance = { className: blockStyles.block, "data-font": block.font, "data-background": block.background };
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
          <label>Фон
            <select value={block.background ?? ""} onChange={event => update(block.id, {
              background: (event.target.value || undefined) as ServiceBlock["background"],
            })}>
              <option value="">По умолчанию</option>
              {Object.entries(serviceBlockBackgrounds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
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
