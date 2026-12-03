"use client";

import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { searchQueryLimit } from "../../../lib/site-search";
import styles from "./services.module.scss";

export default function CatalogSearch({ query, category }: { query: string; category?: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const composing = useRef(false);
  const [pending, startTransition] = useTransition();

  function cancelSearch() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }

  useEffect(() => cancelSearch, [category]);
  useEffect(() => {
    if (!pending && timer.current === null && input.current && input.current.value.trim() !== query) {
      input.current.value = query;
    }
  }, [category, pending, query]);

  function submit(value: string) {
    cancelSearch();
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    const term = value.trim();
    if (term) params.set("q", term);
    startTransition(() => {
      router.replace(params.size ? `/uslugi?${params}` : "/uslugi", { scroll: false });
    });
  }

  function schedule(value: string) {
    cancelSearch();
    timer.current = setTimeout(() => submit(value), 300);
  }

  return <form className={styles.catalogSearch} role="search" action="/uslugi" aria-busy={pending}
    onSubmit={event => {
      event.preventDefault();
      submit(input.current?.value ?? "");
    }}>
    {category && <input type="hidden" name="category" value={category} />}
    <button type="submit" aria-label="Поиск по каталогу">
      <span className={styles.searchIcon} aria-hidden="true" />
    </button>
    <input ref={input} name="q" type="search" aria-label="Поиск по услугам"
      placeholder="Услуга, симптом или метод" defaultValue={query} maxLength={searchQueryLimit}
      onChange={event => {
        if (!composing.current) schedule(event.currentTarget.value);
      }}
      onCompositionStart={() => {
        composing.current = true;
        cancelSearch();
      }}
      onCompositionEnd={event => {
        composing.current = false;
        schedule(event.currentTarget.value);
      }} />
  </form>;
}
