import Link from "next/link";
import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { articleId, validBlock } from "../../../lib/articles";
import { db } from "../../../lib/db";
import styles from "./articles.module.scss";
import ArticleEditor, { CreateArticle } from "./ArticleEditor";
import { createArticleCategory } from "./actions";

export const metadata = { title: "Статьи — Админка", robots: { index: false, follow: false } };

export default async function AdminArticles({ searchParams }: { searchParams: Promise<{ id?: string; categoryError?: string; categorySaved?: string; deleted?: string }> }) {
  if (!await authorized()) redirect("/admin");
  const { id, categoryError } = await searchParams;
  const categories = await db().articleCategory.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { articles: true } } } });
  const article = id && articleId.test(id) ? await db().article.findUnique({ where: { id }, include: { categories: { select: { id: true } } } }) : null;
  const linkTargets = article ? await db().article.findMany({
    where: { published: true, id: { not: article.id } },
    select: { id: true, title: true },
    orderBy: [{ title: "asc" }, { id: "asc" }],
  }) : [];
  const articles = id ? [] : await db().article.findMany({
    select: { id: true, title: true, published: true, categories: { orderBy: { name: "asc" } } }, orderBy: { updatedAt: "desc" },
  });
  return <main className={styles.content}>
    <header className={styles.header}>
      <h1>{id ? "Редактирование статьи" : "Статьи"}</h1>
      {!id && <CreateArticle />}
    </header>
    {id && <Link href="/admin/articles">← Статьи и категории</Link>}
    {article ? <ArticleEditor key={article.id} id={article.id} categories={categories} linkTargets={linkTargets} initial={{
      title: article.title, slug: article.slug, author: article.author, published: article.published, categoryIds: article.categories.map(item => item.id),
      seoTitle: article.seoTitle, seoDescription: article.seoDescription,
      blocks: Array.isArray(article.blocks) ? article.blocks.filter(validBlock) : [],
    }} /> : id ? <p>Статья не найдена.</p> : <div className={styles.dashboard}>
      <section className={styles.panel}>
        <h2>Материалы <span>{articles.length}</span></h2>
        {articles.length ? <ul>{articles.map(article => <li key={article.id}>
          <Link className={styles.row} href={`/admin/articles?id=${article.id}`}>
            <span className={article.published ? styles.live : styles.draft}>
              {article.published ? "Опубликована" : "Черновик"}
            </span>
            <strong>{article.title || "Без названия"}</strong>
            <span className={styles.tags}>{article.categories.length
              ? article.categories.map(item => <span key={item.id}>{item.name}</span>)
              : "Без категории"}</span>
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Link>
        </li>)}</ul> : <p>Статей пока нет.</p>}
      </section>
      <section className={styles.panel}>
        <h2>Категории <span>{categories.length}</span></h2>
        <form action={createArticleCategory}>
          <label>Название категории<input name="name" required maxLength={80} placeholder="Например, отношения" /></label>
          <button type="submit">Добавить категорию</button>
        </form>
        {categoryError && <p role="alert">Введите название категории до 80 символов.</p>}
        <ul>{categories.map(category => <li className={styles.topic} key={category.id}>
          {category.name}<span>{category._count.articles}</span>
        </li>)}</ul>
      </section>
    </div>}
  </main>;
}
