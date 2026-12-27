"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { uploadAdminPhoto, validateAdminPhoto } from "../../../lib/admin-photo-upload";
import { blockAlignments, fontSizes, photoWidths, serviceBlockAppearance, serviceBlockBackgrounds, serviceBlockColors, serviceBlockFonts, serviceBlockLabels, servicePhotoUrl, type ServiceBlock } from "../../../lib/service-content";
import blockStyles from "../../styles/ServiceBlock.module.scss";
import styles from "./services.module.scss";

const blockTypes = ["h2", "h3", "list", "paragraph", "photo", "faq"] as const;
const addBlockLabels = {
  h2: "Добавить заголовок",
  h3: "Добавить подзаголовок",
  list: "Добавить список",
  paragraph: "Добавить абзац",
  photo: "Добавить фото",
  faq: "Добавить FAQ",
};

function FaqFields({ block, change }: { block: ServiceBlock; change: (patch: Partial<ServiceBlock>) => void }) {
  const questions = block.questions ?? [];
  function move(index: number, step: number) {
    const next = [...questions];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    change({ questions: next });
  }
  return <>
    <label>Заголовок блока
      <input required maxLength={300} value={block.value} onChange={event => change({ value: event.target.value })} />
    </label>
    {questions.map((item, index) => <fieldset key={index}>
      <label>Вопрос
        <input required maxLength={500} value={item.question} onChange={event =>
          change({ questions: questions.map((q, i) => i === index ? { ...q, question: event.target.value } : q) })} />
      </label>
      <label>Ответ
        <textarea required rows={4} maxLength={10000} value={item.answer} onChange={event =>
          change({ questions: questions.map((q, i) => i === index ? { ...q, answer: event.target.value } : q) })} />
      </label>
      <div className={styles.blockControls}>
        <button type="button" disabled={!index} onClick={() => move(index, -1)}>Вопрос выше</button>
        <button type="button" disabled={index === questions.length - 1} onClick={() => move(index, 1)}>Вопрос ниже</button>
        <button type="button" disabled={questions.length === 1} onClick={() =>
          change({ questions: questions.filter((_, i) => i !== index) })}>Удалить вопрос</button>
      </div>
    </fieldset>)}
    <button type="button" onClick={() => change({ questions: [...questions, { question: "", answer: "" }] })}>Добавить вопрос</button>
  </>;
}

export default function ServiceContentEditor({ blocks, setBlocks, active, onUploading, faqOnly = false }: {
  faqOnly?: boolean;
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
    <legend>{faqOnly ? "Блоки FAQ" : "Содержание страницы"}</legend>
    <input type="hidden" name="contentBlocks" value={JSON.stringify(blocks)} />
    {blocks.map((block, index) => {
      const appearance = { className: blockStyles.block, ...serviceBlockAppearance(block) };
      const heading = block.type === "h2" || block.type === "h3";
      const bold = block.bold ?? heading;
      return <fieldset key={block.id}>
        <legend>{serviceBlockLabels[block.type]}</legend>
        <div className={styles.blockControls}>
          <button type="button" disabled={index === 0} onClick={() => move(index, -1)}>Выше</button>
          <button type="button" disabled={index === blocks.length - 1} onClick={() => move(index, 1)}>Ниже</button>
          <button type="button" disabled={uploading === block.id} onClick={() => setBlocks(current => current.filter(item => item.id !== block.id))}>Удалить блок</button>
        </div>
        {block.type !== "photo" && block.type !== "faq" && <div className={styles.blockControls}>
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
          <label>Цвет текста
            <select value={block.color ?? ""} onChange={event =>
              update(block.id, { color: (event.currentTarget.value || undefined) as ServiceBlock["color"] })}>
              <option value="">По умолчанию</option>
              {Object.entries(serviceBlockColors).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          {heading && <label>Выравнивание заголовка
            <select value={block.textAlign ?? "left"} onChange={event =>
              update(block.id, { textAlign: event.currentTarget.value as ServiceBlock["textAlign"] })}>
              {Object.entries(blockAlignments).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>}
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
        {block.type === "faq" ? <FaqFields block={block} change={patch => update(block.id, patch)} /> : block.type === "photo" ? <>
          {block.value && <img className={styles.blockPhoto} src={servicePhotoUrl(block.value)} alt={block.alt ?? ""} />}
          <label>Фото до 10 МБ
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={!!uploading} required={!block.value && !uploading}
              onChange={event => {
                const file = event.currentTarget.files?.[0];
                if (file) void upload(block.id, file);
              }} />
          </label>
          <div className={styles.blockControls}>
            <label>Расположение
              <select value={block.align ?? "left"} onChange={event => {
                const align = event.target.value as ServiceBlock["align"];
                update(block.id, { align, wrap: align === "center" ? false : block.wrap });
              }}>
                {Object.entries(blockAlignments).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <label>Ширина фото
              <select value={block.photoWidth ?? ""} onChange={event => {
                const photoWidth = photoWidths.find(width => width === Number(event.target.value));
                update(block.id, { photoWidth, wrap: photoWidth === 100 ? false : block.wrap });
              }}>
                <option value="">Исходный размер</option>
                {photoWidths.map(width => <option key={width} value={width}>{width === 100 ? "100% — на всю ширину" : `${width}%`}</option>)}
              </select>
            </label>
            <label>Обтекание текстом
              <select disabled={block.align === "center" || block.photoWidth === 100}
                value={block.wrap ? "yes" : "no"} onChange={event => update(block.id, { wrap: event.target.value === "yes" })}>
                <option value="no">Выкл.</option>
                <option value="yes">Вкл.</option>
              </select>
            </label>
          </div>
          <small>Для обтекания поставьте фото перед абзацем, выберите «Слева» или «Справа» и ширину меньше 100%. На телефоне фото будет по центру над текстом.</small>
          <label>Подпись под фото (необязательно)
            <input value={block.caption ?? ""} maxLength={500} onChange={event => update(block.id, { caption: event.target.value })} />
          </label>
          <label>Описание фото (ALT)
            <input value={block.alt ?? ""} maxLength={300} onChange={event => update(block.id, { alt: event.target.value })} />
          </label>
        </> : heading ? <label>Текст заголовка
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
      {blockTypes.filter(type => !faqOnly || type === "faq").map(type => <button type="button" key={type} onClick={() => {
        const id = crypto.randomUUID();
        setBlocks(current => [...current, type === "faq"
          ? { id, type, value: "Часто задаваемые вопросы", questions: [{ question: "", answer: "" }] }
          : { id, type, value: "" }]);
      }}>{addBlockLabels[type]}</button>)}
    </div>
  </fieldset>;
}
