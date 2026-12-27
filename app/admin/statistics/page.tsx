import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { getServiceCategories, getPublishedServices } from "../../../lib/services";
import { getTrainings } from "../../../lib/trainings";
import site from "../../site.module.scss";
import styles from "./statistics.module.scss";

const mainPages = [
  "/", "/uslugi", "/articles", "/psihologicheskie-treningi", "/contacts", "/psyhoterapevt", "/detskiy-psiholog",
  "/privacy-policy", "/personal-data-policy",
];

export default async function StatisticsPage() {
  if (!await authorized()) redirect("/admin");

  const [services, sections, categoryCount, drafts, empty, trainings, articles] = await Promise.all([
    getPublishedServices(),
    getServiceCategories(),
    db().serviceCategory.count(),
    db().service.count({ where: { published: false, kind: { not: "empty" } } }),
    db().service.count({ where: { published: false, kind: "empty" } }),
    getTrainings(),
    db().article.groupBy({ by: ["published"], _count: { _all: true } }),
  ]);
  const visibleCategories = sections.filter(section => section.published);
  const servicePages = services.filter(service => service.kind === "draft" && service.slug).length;
  const publishedArticles = articles.find(item => item.published)?._count._all ?? 0;
  const draftArticles = articles.find(item => !item.published)?._count._all ?? 0;

  return <main className={site.content}>
    <h1>Статистика</h1>
    <div className={styles.cards}>
      <section className={styles.card}>
        <h2>Страницы сайта без статей</h2>
        <p className={styles.total}>{mainPages.length + visibleCategories.length + servicePages + trainings.length}</p>
        <dl>
          <div><dt>Основные страницы</dt><dd>{mainPages.length}</dd></div>
          <div><dt>Категории услуг</dt><dd>{visibleCategories.length}</dd></div>
          <div><dt>Страницы услуг и методов</dt><dd>{servicePages}</dd></div>
          <div><dt>Страницы тренингов</dt><dd>{trainings.length}</dd></div>
        </dl>
      </section>
      <section className={styles.card}>
        <h2>Страницы категорий</h2>
        <p className={styles.total}>{categoryCount}</p>
        <dl>
          <div><dt>Опубликовано</dt><dd>{visibleCategories.length}</dd></div>
          <div><dt>Не опубликовано</dt><dd>{categoryCount - visibleCategories.length}</dd></div>
        </dl>
      </section>
      <section className={styles.card}>
        <h2>Услуги и методы</h2>
        <p className={styles.total}>{services.length + drafts + empty}</p>
        <dl>
          <div><dt>Опубликовано</dt><dd>{services.length}</dd></div>
          <div><dt>Не опубликовано</dt><dd>{drafts + empty}</dd></div>
          <div><dt>– Черновики</dt><dd>{drafts}</dd></div>
          <div><dt>– Не заполнено</dt><dd>{empty}</dd></div>
        </dl>
      </section>
      <section className={styles.card}>
        <h2>Статьи</h2>
        <p className={styles.total}>{publishedArticles + draftArticles}</p>
        <dl>
          <div><dt>Опубликовано</dt><dd>{publishedArticles}</dd></div>
          <div><dt>Черновики</dt><dd>{draftArticles}</dd></div>
        </dl>
      </section>
    </div>
  </main>;
}
