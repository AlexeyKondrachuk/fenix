import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "../../../components/Breadcrumbs";
import { findSearchResults } from "../../../lib/search-results";
import { normalizeSearchText, searchPath, searchQueryLimit, searchWords } from "../../../lib/site-search";
import styles from "./search.module.scss";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Поиск по сайту", robots: { index: false, follow: true } };
const pageSize = 15;

function Highlight({ text, words }: { text: string; words: string[] }) {
  const pattern = words.slice().sort((a, b) => b.length - a.length)
    .map(word => word.replaceAll("е", "[её]")).join("|");
  return <>{text.split(new RegExp(`(${pattern})`, "giu")).map((part, index) =>
    words.includes(normalizeSearchText(part)) ? <mark key={index}>{part}</mark> : part)}</>;
}

export default async function SearchPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, searchQueryLimit) : "";
  const words = searchWords(query);
  const results = await findSearchResults(words);
  const totalPages = Math.max(1, Math.ceil(results.length / pageSize));
  const requestedPage = typeof params.page === "string" && /^\d+$/.test(params.page) ? Number(params.page) : 1;
  const page = Math.min(Math.max(1, requestedPage), totalPages);

  return <main className={styles.main}>
    <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Поиск" }]} />
    <h1>Поиск по сайту</h1>
    <form className={styles.form} action="/search" role="search">
      <input type="search" name="q" aria-label="Поиск по сайту" placeholder="Услуга, раздел или тема статьи"
        defaultValue={query} maxLength={searchQueryLimit} required />
      <button type="submit">Найти</button>
    </form>
    {words.length > 0 && (results.length ? <>
      <p className={styles.count}>Найдено результатов — {results.length}</p>
      <ul className={styles.results} role="list">
        {results.slice((page - 1) * pageSize, page * pageSize).map((result, index) => <li key={`${result.href}-${index}`}>
          <span className={styles.category}>{result.category}</span>
          <h2><Link href={result.href}><Highlight text={result.title} words={words} /></Link></h2>
          {result.excerpt && <p><Highlight text={result.excerpt} words={words} /></p>}
        </li>)}
      </ul>
      {totalPages > 1 && <nav className={styles.pages} aria-label="Страницы результатов">
        {page > 1 && <Link href={searchPath(query, page - 1)}>← Назад</Link>}
        <span>Страница {page} из {totalPages}</span>
        {page < totalPages && <Link href={searchPath(query, page + 1)}>Далее →</Link>}
      </nav>}
    </> : <p className={styles.count}>По запросу «{query}» ничего не найдено. Попробуйте другое слово или более короткий запрос.</p>)}
  </main>;
}
