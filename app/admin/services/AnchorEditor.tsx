"use client";
import { useSaveNotice } from "../Notifications";

import { useActionState, useState } from "react";
import site from "../../site.module.scss";
import { createServiceAnchor } from "./actions";
import { anchorPages, type ServiceState } from "./options";
import styles from "./services.module.scss";

export default function AnchorEditor({ enabled }: { enabled: string[] }) {
  const [path, setPath] = useState<string>(anchorPages[0].path);
  const [block, setBlock] = useState("");
  const [state, action, pending] = useActionState(createServiceAnchor, {} satisfies ServiceState);
  useSaveNotice(state, "Якорь сохранён");
  const page = anchorPages.find(item => item.path === path);
  const href = block ? `${path}#${block}` : "";
  const exists = enabled.includes(href);

  return <form action={action} className={`${site.form} ${styles.editor}`}>
    <label>Страница
      <select value={path} onChange={event => { setPath(event.target.value); setBlock(""); }}>
        {anchorPages.map(item => <option key={item.path} value={item.path}>{item.label}</option>)}
      </select>
    </label>
    <label>Блок на странице
      <select value={block} onChange={event => setBlock(event.target.value)} required>
        <option value="">Выберите блок</option>
        {page?.blocks.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    </label>
    <input type="hidden" name="anchor" value={href} />
    {href && <p>Адрес якоря <code>{href}</code></p>}
    {exists && <p>Этот якорь доступен в редакторе услуг.</p>}
    {state.error && <p role="alert">{state.error}</p>}
    <button type="submit" disabled={pending || !href || exists}>Создать якорь</button>
  </form>;
}
