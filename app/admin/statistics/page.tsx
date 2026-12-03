import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { getPublishedServices } from "../../../lib/services";
import { getTrainings } from "../../../lib/trainings";
import site from "../../site.module.scss";
import styles from "./statistics.module.scss";

const mainPages = [
  "/", "/uslugi", "/articles", "/treningi", "/contacts", "/psyhoterapevt", "/detskiy-psiholog",
  "/privacy-policy", "/personal-data-policy",
];

export default async function StatisticsPage() {
  if (!await authorized()) redirect("/admin");

  const [services, trainings, articles] = await Promise.all([
    getPublishedServices(),
    getTrainings(),
    db().article.groupBy({ by: ["published"], _count: { _all: true } }),
  ]);
  const servicePages = services.filter(service => service.kind === "draft" && service.slug).length;
  const publishedArticles = articles.find(item => item.published)?._count._all ?? 0;
  const draftArticles = articles.find(item => !item.published)?._count._all ?? 0;

  return <main className={site.content}>
    <h1>Статистика</h1>
    <div className={styles.cards}>
      <section className={styles.card}>
        <h2>Страницы сайта без статей</h2>
        <p className={styles.total}>{mainPages.length + servicePages + trainings.length}</p>
        <dl>
          <div><dt>Основные страницы</dt><dd>{mainPages.length}</dd></div>
          <div><dt>Страницы услуг и методов</dt><dd>{servicePages}</dd></div>
          <div><dt>Страницы тренингов</dt><dd>{trainings.length}</dd></div>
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
