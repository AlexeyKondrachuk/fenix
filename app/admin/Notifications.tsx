"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import styles from "./Notifications.module.scss";

const messages = {
  categoryLive: "Страница категории опубликована",
  categorySaved: "Категория сохранена без публикации страницы",
  published: "Услуга опубликована",
  updated: "Изменения услуги сохранены",
  withdrawn: "Услуга снята с публикации и сохранена в черновиках",
  draft: "Черновик услуги сохранён",
  link: "Ссылка сохранена",
  removed: "Ссылка удалена",
  publish: "Отзыв опубликован",
  reject: "Отзыв отклонён",
  unpublish: "Отзыв снят с публикации",
  deleted: "Отзыв удалён",
};

type Notice = { text: string; error?: boolean; detail?: string };

export function notify(text: string, error = false) {
  window.dispatchEvent(new CustomEvent<Notice>("admin-notice", { detail: { text, error } }));
}

export function useSaveNotice(state: { saved?: boolean; error?: string }, message = "Изменения сохранены") {
  useEffect(() => {
    if (state.error) notify(state.error, true);
    else if (state.saved) notify(message);
  }, [state, message]);
}

export default function Notifications() {
  const params = useSearchParams();
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState<Notice>();

  useEffect(() => {
    function receive(event: Event) {
      setNotice((event as CustomEvent<Notice>).detail);
    }
    window.addEventListener("admin-notice", receive);
    return () => window.removeEventListener("admin-notice", receive);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    const query = url.searchParams;
    const key = query.get("notice");
    let text = key && Object.hasOwn(messages, key) ? messages[key as keyof typeof messages] : "";
    if (path === "/admin/services" && query.get("method") === "1") {
      if (key === "published") text = "Метод опубликован";
      if (key === "withdrawn") text = "Метод снят с публикации и сохранён в черновиках";
      if (key === "updated") text = "Изменения метода сохранены";
      if (key === "draft") text = "Черновик метода сохранён";
      query.delete("method");
    }
    if (query.get("saved") === "1") text = path === "/admin/psihologicheskie-treningi" ? "Тренинг сохранён" : "Контакты сохранены";
    if (query.get("categorySaved") === "1") text = "Категория создана";
    if (query.get("deleted") === "1") text = "Статья удалена";
    if (path === "/admin/hero" && query.get("status") === "saved") {
      text = "Фото сохранено";
      query.delete("status");
    }
    if (!text) return;
    if (path === "/admin/services" && key && typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel("fenix-service-catalog");
      channel.postMessage("refresh");
      channel.close();
    }
    const detail = path === "/admin/services" && (key === "published" || key === "withdrawn")
      ? query.get("serviceTitle") ?? undefined : undefined;
    for (const name of ["serviceTitle", "notice", "saved", "categorySaved", "deleted"]) query.delete(name);
    window.history.replaceState(null, "", url);
    setNotice({ text, detail });
  }, [params, path]);

  useEffect(() => {
    if (!notice) return;
    const element = dialog.current!;
    element.showModal();
    if (notice.error) return;
    const timer = window.setTimeout(() => element.close(), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return <dialog ref={dialog} className={styles.dialog} data-error={notice?.error}
    aria-labelledby="admin-notice-title" onClose={() => setNotice(undefined)}>
    <span aria-hidden="true">{notice?.error ? "!" : "✓"}</span>
    <p id="admin-notice-title">{notice?.text}</p>
    {notice?.detail && <div className={styles.detail}>«{notice.detail}»</div>}
    <button type="button" aria-label="Закрыть" onClick={() => dialog.current?.close()}>×</button>
  </dialog>;
}
