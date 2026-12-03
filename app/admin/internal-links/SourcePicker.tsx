"use client";

import { useState } from "react";
import site from "../../site.module.scss";
import styles from "./internal-links.module.scss";

export default function SourcePicker({ pages, selected }: {
  pages: { value: string; label: string }[];
  selected: string;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(selected);

  return <form className={`${site.form} ${styles.form}`} method="get" action="/admin/internal-links">
    <label>Поиск страницы
      <input type="search" value={search} onChange={event => setSearch(event.target.value)} />
    </label>
    <label>На какой странице поставить ссылку
      <select name="source" value={page} onChange={event => setPage(event.target.value)} required>
        <option value="">Выберите страницу</option>
        {pages.filter(item => item.value === page || item.label.toLowerCase().includes(search.trim().toLowerCase()))
          .map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
    </label>
    <button type="submit">Открыть текст страницы</button>
  </form>;
}
