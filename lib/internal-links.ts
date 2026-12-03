import { cache } from "react";
import { db } from "./db";
import { articlePath } from "./article-seo";
import { articleLinkRanges, validBlock } from "./articles";
import { getPublishedServices, getServiceCatalog, serviceHref } from "./services";
import { serviceCatalogItemId } from "./service-options";
import { getTrainings } from "./trainings";
import { catalogSubgroups } from "./catalog-groups";
import { catalogHeading, catalogIntro, catalogSource, catalogSubgroupId, normalizeLinkText, serviceLinkBlocks, type InternalLinkRanges, type LinkBlock } from "./internal-link-text";

export const getInternalLinks = cache((source: string) => db().internalLink.findMany({
  where: { source }, orderBy: [{ block: "asc" }, { start: "asc" }],
}));

export const getLinkPages = cache(async () => {
  const [articles, services] = await Promise.all([
    db().article.findMany({ where: { published: true }, select: { id: true, slug: true, title: true }, orderBy: { title: "asc" } }),
    getPublishedServices(),
  ]);
  return [
    { value: catalogSource, label: "Все услуги", href: "/uslugi", source: true },
    ...services.flatMap(service => {
      const href = serviceHref(service);
      return href ? [{ value: `service:${service.id}`, label: service.title, href, source: service.kind === "draft" }] : [];
    }),
    ...articles.map(article => ({
      value: `article:${article.id}`, label: `Статья — ${article.title}`, href: articlePath(article), source: true,
    })),
  ];
});

export const getLinkTargets = cache(async () => {
  const [pages, catalog, services, trainings] = await Promise.all([
    getLinkPages(), getServiceCatalog(),
    db().service.findMany({ where: { published: true, kind: "draft", slug: { not: null } } }),
    getTrainings(),
  ]);
  return [
    ...pages,
    ...catalog.flatMap(group => [
      { value: `catalog-section:${group.value}`, label: `Каталог — ${group.label}`, href: `/uslugi#${group.value}` },
      ...(group.value === "formats" ? [] : catalogSubgroups(group.value, group.textItems.length ? group.textItems : group.services))
        .map(({ title }) => ({ value: `catalog-subgroup:${group.value}:${title}`, label: `Каталог — ${title}`,
          href: `/uslugi#${encodeURIComponent(catalogSubgroupId(group.value, title))}` })),
      ...(group.textItems.length ? group.textItems : group.services.filter(item => group.value === "child" || item.catalogGroup || serviceHref(item)))
        .map(item => ({ value: `catalog-item:${item.id}`, label: `Каталог — ${item.title}`, href: `/uslugi#${serviceCatalogItemId(item.id)}` })),
    ]),
    ...services.flatMap(service => {
      const { sections, facts, template } = serviceLinkBlocks(service);
      const hasFacts = facts.some(fact => template !== "child" || fact.key !== "age");
      return [...sections, ...facts,
        ...(hasFacts ? [{ key: "facts", label: "Условия приёма" }] : []),
        ...(service.summary.trim() ? [{ key: "summary", label: "Краткое описание" }] : []), { key: "booking", label: "Запись на приём" }]
        .map(({ key, label }) => ({
          value: `service-part:${service.id}:${key}`, label: `${service.title} — ${label}`, href: `${serviceHref(service)}#service-${key}`,
        }));
    }),
    ...trainings.map(training => ({ value: `training:${training.id}`, label: `Тренинг — ${training.title}`, href: `/treningi/${training.slug}` })),
    ...Object.entries({
      "/": "Главная", "/articles": "Все статьи", "/treningi": "Все тренинги", "/contacts": "Контакты",
      "/psyhoterapevt": "Психотерапевт", "/detskiy-psiholog": "Детский психолог",
      "/privacy-policy": "Политика конфиденциальности", "/personal-data-policy": "Обработка персональных данных",
    }).map(([href, label]) => ({ value: href, label, href })),
  ];
});

export async function getLinkSourceBlocks(source: string): Promise<(LinkBlock & { occupied?: { start: number; end: number }[] })[]> {
  if (source === catalogSource) {
    const groups = await getServiceCatalog();
    return [
      { key: "title", label: "Заголовок", text: catalogHeading },
      { key: "intro", label: "Вступление", text: catalogIntro },
      ...groups.flatMap(group => [
        { key: group.value, label: "Заголовок раздела", text: group.label },
        ...(group.textItems.length
          ? group.textItems.filter(item => group.value !== "methods" || !serviceHref(item))
            .map(item => ({ key: item.id, label: group.label, text: item.title }))
          : group.services.filter(item => !item.catalogGroup && group.value !== "child" && !!serviceHref(item) && item.summary)
            .map(item => ({ key: item.id, label: item.title, text: item.summary }))),
      ]),
    ];
  }
  const [type, id] = source.split(":");
  if (type === "article") {
    const article = await db().article.findUnique({ where: { id, published: true } });
    const blocks = Array.isArray(article?.blocks) ? article.blocks.filter(validBlock) : [];
    return [
      ...(article ? [{ key: "title", label: "Заголовок статьи", text: article.title }] : []),
      ...blocks.flatMap((block, index) => block.type === "text" ? [{
        key: block.id, label: `${block.heading ? "Подзаголовок" : "Текстовый блок"} ${index + 1}`,
        text: normalizeLinkText(block.text), occupied: articleLinkRanges(block.text, block.links ?? [])
          .map(({ start, end }) => ({ start: normalizeLinkText(block.text.slice(0, start)).length, end: normalizeLinkText(block.text.slice(0, end)).length })),
      }] : []),
    ];
  }
  const service = type === "service" ? await db().service.findUnique({ where: { id, published: true, kind: "draft" } }) : null;
  return service ? serviceLinkBlocks(service).blocks : [];
}

export async function getInternalLinkRanges(source: string) {
  const saved = await getInternalLinks(source);
  const ranges: InternalLinkRanges = new Map();
  if (!saved.length) return ranges;
  const targets = new Map((await getLinkTargets()).map(item => [item.value, item.href]));
  for (const link of saved) {
    const href = targets.get(link.target);
    if (!href) continue;
    const block = ranges.get(link.block) ?? [];
    block.push({ start: link.start, end: link.start + link.phrase.length, phrase: link.phrase, href });
    ranges.set(link.block, block);
  }
  return ranges;
}
