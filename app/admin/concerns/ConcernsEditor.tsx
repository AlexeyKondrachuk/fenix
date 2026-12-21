"use client";
import { useSaveNotice } from "../Notifications";
import { useActionState, useState } from "react";
import { createClientId } from "../../../lib/client-id";
import type { Concerns } from "../../../lib/concerns-data";
import { saveConcerns } from "./actions";
import styles from "./concerns.module.scss";

export default function ConcernsEditor({ initial }: { initial: Concerns }) {
  const [title, setTitle] = useState(initial.title);
  const [lead, setLead] = useState(initial.lead);
  const [emphasis, setEmphasis] = useState(initial.emphasis);
  const [description, setDescription] = useState(initial.description);
  const [subtitle, setSubtitle] = useState(initial.subtitle);
  const [cards, setCards] = useState(() => initial.cards.map((c, index) => ({ id: `initial-${index}`, ...c })));
  const [state, action, pending] = useActionState(saveConcerns, {});
  useSaveNotice(state, "Изменения сохранены");
  const [dirty, setDirty] = useState(false);
  const content: Concerns = { title, lead, emphasis, description, subtitle, cards: cards.map(({ title, text }) => ({ title, text })) };
  function update(id: string, patch: Partial<(typeof cards)[number]>) {
    setCards(current => current.map(c => c.id === id ? { ...c, ...patch } : c)); setDirty(true);
  }
  function move(index: number, offset: number) {
    setCards(current => { const next = [...current]; const dest = index + offset;
      if (dest < 0 || dest >= next.length) return current;
      [next[index], next[dest]] = [next[dest], next[index]]; return next;
    }); setDirty(true);
  }
  return <form action={form => { setDirty(false); action(form); }} className={styles.form}>
    <fieldset disabled={pending} className={styles.fields}>
      <label>Заголовок блока<input required maxLength={200} value={title} onChange={e => { setTitle(e.target.value); setDirty(true); }} /></label>
      <label>Вводная фраза<input required maxLength={200} value={lead} onChange={e => { setLead(e.target.value); setDirty(true); }} /></label>
      <label>Выделенное окончание фразы<input required maxLength={200} value={emphasis} onChange={e => { setEmphasis(e.target.value); setDirty(true); }} /></label>
      <label>Вступительный текст<textarea required rows={5} maxLength={1500} value={description} onChange={e => { setDescription(e.target.value); setDirty(true); }} /></label>
      <label>Подзаголовок<input required maxLength={500} value={subtitle} onChange={e => { setSubtitle(e.target.value); setDirty(true); }} /></label>
      <input type="hidden" name="content" value={JSON.stringify(content)} />
      <p>Карточки отображаются на сайте слева направо. Изменения публикуются после сохранения.</p>
      <ol className={styles.list}>{cards.map((card, index) => <li key={card.id}>
        <label>Название карточки<input required maxLength={200} value={card.title} onChange={e => update(card.id, { title: e.target.value })} /></label>
        <label>Описание<textarea required rows={7} maxLength={1000} value={card.text} onChange={e => update(card.id, { text: e.target.value })} /></label>
        <div className={styles.tools}>
          <button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Переместить карточку ${index + 1} выше`}>↑ Выше</button>
          <button type="button" disabled={index === cards.length - 1} onClick={() => move(index, 1)} aria-label={`Переместить карточку ${index + 1} ниже`}>↓ Ниже</button>
          <button type="button" onClick={() => { setCards(current => current.filter(c => c.id !== card.id)); setDirty(true); }} aria-label={`Удалить карточку ${index + 1}`}>Удалить</button>
        </div>
      </li>)}</ol>
      <button type="button" disabled={cards.length >= 30} onClick={() => {
        const id = createClientId();
        setCards(current => [...current, { id, title: "", text: "" }]);
        setDirty(true);
      }}>+ Добавить карточку</button>
    </fieldset>
    <div className={styles.save}><button type="submit" disabled={pending}>{pending ? "Сохраняем…" : "Сохранить изменения"}</button>
      <span role="status" aria-live="polite">{state.error || (dirty ? "Есть несохранённые изменения" : "")}</span>
    </div>
  </form>;
}
