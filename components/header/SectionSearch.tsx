"use client";

import { useEffect, useState } from "react";
import type { SearchResult } from "../../lib/search-results";
import { searchPath, searchQueryLimit, searchWords, sectionMatches } from "../../lib/site-search";
import Dropdown from "./Dropdown";
import styles from "./Header.module.scss";

const magnifier = <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
  <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.1 15.1 4.4 4.4" />
</svg>;

export default function SectionSearch({ mobile = false }: { mobile?: boolean }) {
  const [query, setQuery] = useState("");
  const term = query.trim();
  const words = searchWords(term);
  const [preview, setPreview] = useState<{ query: string; results: SearchResult[] | null }>();
  const canPreview = term.length >= 2 && words.length > 0;
  const fallback = sectionMatches(words).slice(0, 5).map(({ href, label }) => ({
    href, title: label, category: "Раздел сайта", excerpt: "",
  }));
  const results = preview?.query === term ? preview.results ?? fallback : fallback;
  const loading = canPreview && preview?.query !== term;

  useEffect(() => {
    if (!canPreview) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Search suggestions unavailable");
        const results: SearchResult[] = await response.json();
        if (!controller.signal.aborted) setPreview({ query: term, results });
      } catch {
        if (!controller.signal.aborted) setPreview({ query: term, results: null });
      }
    }, 250);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [canPreview, term]);

  return <Dropdown className={styles.search} label="Поиск" trigger={<>
    {magnifier}
    {!mobile && <span className={styles.searchText}>Поиск</span>}
    </>}>
    <div className={styles.searchPanel}>
      <form className={styles.searchField} action="/search" role="search" onSubmit={event => {
        if (!words.length) event.preventDefault();
      }}>
        {magnifier}
        <input type="search" name="q" maxLength={searchQueryLimit} required aria-label="Поиск по сайту" placeholder="Поиск по сайту"
          value={query} onChange={event => setQuery(event.target.value)} />
      </form>
      {words.length > 0 && <div className={styles.searchResults}>
        {results.length > 0 ? <ul className={styles.searchMatches} role="list">
          {results.map(({ href, title, category, excerpt }) => <li key={`${href}-${title}`}><a href={href} onClick={event => {
            const panel = event.currentTarget.closest("details");
            if (panel) {
              panel.open = false;
              panel.querySelector("summary")?.focus({ preventScroll: true });
            }
          }}>
            <span>{title}</span>
            <small>{excerpt || category}</small>
          </a></li>)}
        </ul> : <p className={styles.searchStatus} role="status">
          {loading ? "Ищем совпадения…" : !canPreview ? "Введите ещё один символ для подсказок."
            : preview?.results === null ? "Подсказки недоступны." : "Совпадений не найдено."}
        </p>}
        <a className={styles.fullSearchLink} href={searchPath(term)}>
          Все результаты <span aria-hidden="true">→</span>
        </a>
      </div>}
    </div>
  </Dropdown>;
}
