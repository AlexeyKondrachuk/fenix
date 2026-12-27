import { articlePath } from "../../../lib/article-seo";
import { db } from "../../../lib/db";
import { servicePath } from "../../../lib/service-options";
import { getTrainings } from "../../../lib/trainings";

export async function getPageOptions(excludeId?: string | null) {
  const [services, categories, trainings, articles] = await Promise.all([
    db().service.findMany({
      where: { published: true, kind: "draft", slug: { not: null }, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { slug: true, title: true }, orderBy: { title: "asc" },
    }),
    db().serviceCategory.findMany({
      where: { published: true }, select: { slug: true, title: true }, orderBy: { title: "asc" },
    }),
    getTrainings(),
    db().article.findMany({
      where: { published: true }, select: { id: true, slug: true, title: true }, orderBy: { title: "asc" },
    }),
  ]);
  return [
    { label: "Основные страницы", items: [
      { title: "Главная", href: "/" },
      { title: "Услуги", href: "/uslugi" },
      { title: "Психотерапевт", href: "/psyhoterapevt" },
      { title: "Детский психолог", href: "/detskiy-psiholog" },
      { title: "Тренинги", href: "/psihologicheskie-treningi" },
      { title: "Медитации", href: "/meditacii-online" },
      { title: "Психологические тесты", href: "/psihologicheskie-testy" },
      { title: "Статьи", href: "/articles" },
      { title: "Контакты", href: "/contacts" },
    ] },
    { label: "Услуги", items: services.flatMap(({ slug, title }) => slug ? [{ title, href: servicePath(slug) }] : []) },
    { label: "Категории услуг", items: categories.map(({ slug, title }) => ({ title, href: `/uslugi/category/${slug}` })) },
    { label: "Тренинги", items: trainings.map(({ slug, title }) => ({ title, href: `/psihologicheskie-treningi/${slug}` })) },
    { label: "Статьи", items: articles.map(article => ({ title: article.title, href: articlePath(article) })) },
  ];
}
