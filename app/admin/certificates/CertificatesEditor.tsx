"use client";
import { useSaveNotice } from "../Notifications";
import { useActionState, useState } from "react";
import type { Certificate, Certificates } from "../../../lib/certificates-data";
import type { CertificateRole } from "../../../lib/certificates";
import { educationSpecialists } from "../../../lib/education-specialists";
import { uploadAdminPhoto, validateAdminPhoto } from "../../../lib/admin-photo-upload";
import { saveCertificates, type SaveState } from "./actions";
import styles from "../concerns/concerns.module.scss";
import local from "./certificates.module.scss";

export default function CertificatesEditor({ initial, role }: { initial: Certificates; role: CertificateRole }) {
  const [title, setTitle] = useState(initial.title);
  const [items, setItems] = useState(initial.items);
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ target: string; message: string; error: boolean }>();
  const [state, action, pending] = useActionState<SaveState, FormData>(async (previous, data) => {
    try {
      const result = await saveCertificates(role, previous, data);
      if (result.saved) {
        setDirty(false);
        setFeedback(undefined);
      }
      return result;
    } catch {
      return { error: "Не удалось отправить изменения. Проверьте соединение и попробуйте сохранить снова." };
    }
  }, {});
  useSaveNotice(state, role === "licenses" ? "Лицензии сохранены" : `${educationSpecialists[role].name} — сертификаты сохранены`);
  function update(id: string, patch: Partial<Certificate>) { setItems(current => current.map(i => i.id === id ? { ...i, ...patch } : i)); setDirty(true); }

  async function upload(file: File, id?: string) {
    const target = id ?? "new";
    const fail = (message: string) => setFeedback({ target, message, error: true });
    setUploading(target);
    setFeedback(undefined);
    try {
      validateAdminPhoto(file);
      const uploaded = await uploadAdminPhoto("certificates", file);
      if (id) update(id, { file: uploaded });
      else { setItems(current => [...current, { id: uploaded.slice(0, -4), title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "), year: "", file: uploaded }]); setDirty(true); }
      setFeedback({ target, message: "Фото загружено. Нажмите «Сохранить изменения».", error: false });
    } catch (error) { fail(error instanceof Error ? error.message : "Не удалось загрузить фото."); }
    finally { setUploading(null); }
  }
  function uploadNotice(target: string) {
    if (uploading === target) return <p className={local.notice} role="status">Загружаем фото…</p>;
    if (feedback?.target !== target) return null;
    return <p className={feedback.error ? local.error : local.notice} role={feedback.error ? "alert" : "status"}>{feedback.message}</p>;
  }
  function move(index: number, offset: number) { setItems(current => { const next = [...current]; const destination = index + offset; if (destination < 0 || destination >= next.length) return current; [next[index], next[destination]] = [next[destination], next[index]]; return next; }); setDirty(true); }
  return <form action={action} className={styles.form}>
    <fieldset disabled={pending || uploading !== null} className={styles.fields}>
      <label>Заголовок блока<input required maxLength={200} value={title} onChange={e => { setTitle(e.target.value); setDirty(true); }} /></label>
      <input type="hidden" name="content" value={JSON.stringify({ title, items })} />
      <p>Фото JPG, PNG или WebP до 10 МБ. После загрузки задайте подпись и нажмите «Сохранить изменения». Удаление убирает документ из галереи; исходные файлы сохраняются в медиаархиве.</p>
      <ol className={styles.list}>{items.map((item, index) => <li key={item.id}>
        <img className={local.preview} src={`/api/certificates/${item.file}`} alt={item.title} />
        <label>Название документа<input required maxLength={300} value={item.title} onChange={e => update(item.id, { title: e.target.value })} /></label>
        <label>Год (необязательно)<input maxLength={9} placeholder="2016 или 2010–2011" pattern="[0-9]{4}(?:(?:–|-)[0-9]{4})?" value={item.year} onChange={e => update(item.id, { year: e.target.value })} /></label>
        <label>Заменить фото<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0]; if (file) void upload(file, item.id); e.target.value = ""; }} /></label>
        {uploadNotice(item.id)}
        <div className={styles.tools}><button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Переместить документ ${index + 1} выше`}>↑ Выше</button><button type="button" disabled={index === items.length - 1} onClick={() => move(index, 1)} aria-label={`Переместить документ ${index + 1} ниже`}>↓ Ниже</button><button type="button" onClick={() => { setItems(current => current.filter(i => i.id !== item.id)); setDirty(true); }} aria-label={`Удалить документ ${index + 1}`}>Удалить</button></div>
      </li>)}</ol>
      {items.length < 100 && <label>+ Добавить документ<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0]; if (file) void upload(file); e.target.value = ""; }} /></label>}
      {uploadNotice("new")}
    </fieldset>
    {state.error && <p className={local.error} role="alert">{state.error}</p>}
    <div className={styles.save}><button type="submit" disabled={pending || uploading !== null}>{pending ? "Сохраняем…" : "Сохранить изменения"}</button><span role="status">{dirty ? "Есть несохранённые изменения" : ""}</span></div>
  </form>;
}
