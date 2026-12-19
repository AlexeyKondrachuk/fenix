"use client";
import { useSaveNotice } from "../Notifications";

import { useActionState, useState } from "react";
import type { LinkBlock } from "../../../lib/internal-link-text";
import site from "../../site.module.scss";
import styles from "./internal-links.module.scss";
import { saveInternalLink } from "./actions";

export default function LinkEditor({ source, blocks, targets, editing }: {
  source: string;
  blocks: LinkBlock[];
  targets: { value: string; label: string; href: string }[];
  editing?: { id: string; block: string; start: number; phrase: string; target: string };
}) {
  const [block, setBlock] = useState(editing?.block ?? blocks[0]?.key ?? "");
  const [selection, setSelection] = useState(editing ? { start: editing.start, phrase: editing.phrase } : { start: 0, phrase: "" });
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState(editing?.target ?? "");
  const [state, action, pending] = useActionState(saveInternalLink.bind(null, source, editing?.id ?? null), {});
  useSaveNotice(state);
  const text = blocks.find(item => item.key === block)?.text ?? "";
  const chosen = targets.find(item => item.value === target);
  const matches = text.slice(selection.start, selection.start + selection.phrase.length) === selection.phrase;

  return <form className={`${site.form} ${styles.form}`} action={action}>
    <label>Блок с текстом
      <select name="block" value={block} onChange={event => {
        setBlock(event.target.value);
        setSelection({ start: 0, phrase: "" });
      }}>
        {blocks.map(item => <option key={item.key} value={item.key}>{item.label} · {item.text.slice(0, 60)}</option>)}
      </select>
    </label>
    <label>Выделите фразу в тексте
      <textarea key={block} readOnly rows={8} value={text} onSelect={event => {
        const { selectionStart, selectionEnd, value } = event.currentTarget;
        const raw = value.slice(selectionStart, selectionEnd);
        setSelection({ start: selectionStart + raw.length - raw.trimStart().length, phrase: raw.trim() });
      }} />
    </label>
    <input type="hidden" name="start" value={selection.start} />
    <input type="hidden" name="phrase" value={selection.phrase} />
    {selection.phrase && <p>Текст ссылки — <strong>{selection.phrase}</strong></p>}
    {selection.phrase && !matches && <p role="status">Текст изменился. Выделите фразу заново.</p>}
    <label>Поиск по страницам и разделам назначения
      <input type="search" value={search} onChange={event => setSearch(event.target.value)} />
    </label>
    <label>Куда ведёт ссылка
      <select name="target" value={target} onChange={event => setTarget(event.target.value)} required>
        <option value="">Выберите назначение</option>
        {targets.filter(item => item.value === target || `${item.label} ${item.href}`.toLowerCase().includes(search.trim().toLowerCase()))
          .map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
    </label>
    {chosen && <p><a href={chosen.href} target="_blank" rel="noreferrer">Проверить назначение ↗</a></p>}
    {state.error && <p role="alert">{state.error}</p>}
    <button type="submit" disabled={pending || !selection.phrase || !matches || !chosen}>
      {pending ? "Сохраняем…" : "Сохранить ссылку"}
    </button>
  </form>;
}
