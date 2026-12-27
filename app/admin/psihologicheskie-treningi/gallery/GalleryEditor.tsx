"use client";

import { useActionState, useState } from "react";
import { uploadAdminPhoto, validateAdminPhoto } from "../../../../lib/admin-photo-upload";
import { defaultTrainingSlides } from "../../../../lib/training-slides";
import styles from "../trainings-admin.module.scss";
import { saveGallery } from "./actions";

export default function GalleryEditor({ slides }: { slides: { file: string }[] }) {
  const [files, setFiles] = useState(() => slides.map(slide => slide.file));
  const [status, action, pending] = useActionState(saveGallery, "");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  function replace(index: number, file: string) {
    setFiles(current => current.map((value, position) => position === index ? file : value));
    setMessage("Сохраните изменения, чтобы обновить слайдер на сайте.");
  }

  async function upload(index: number, file: File) {
    setMessage("");
    setUploading(true);
    try {
      validateAdminPhoto(file);
      replace(index, await uploadAdminPhoto("trainings", file));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Не удалось загрузить фото.");
    } finally {
      setUploading(false);
    }
  }

  return <form action={action} onSubmit={() => setMessage("")}>
    {files.map((file, index) => <input key={index} type="hidden" name="photo" value={file} />)}
    <fieldset disabled={pending || uploading}>
      <legend>Фотографии слайдера</legend>
      <div className={styles.photos}>
        {files.map((file, index) => <div key={index}>
          <img src={file ? `/api/training-images/${file}` : defaultTrainingSlides[index].src} alt={`Слайд ${index + 1}`} />
          <label>Заменить фото {index + 1}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
              const selected = event.target.files?.[0];
              event.target.value = "";
              if (selected) void upload(index, selected);
            }} />
          </label>
          {file && <button type="button" onClick={() => replace(index, "")}>Вернуть исходное фото</button>}
        </div>)}
      </div>
      <button type="submit">{pending ? "Сохраняем…" : "Сохранить слайдер"}</button>
    </fieldset>
    <p role="status">{uploading ? "Загружаем фото…" : message || status}</p>
  </form>;
}
