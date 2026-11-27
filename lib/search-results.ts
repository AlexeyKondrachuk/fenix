import { articlePath } from "./article-seo";
import { validBlock } from "./articles";
import { db } from "./db";
import { categories, serviceCatalogItemId } from "./service-options";
import { getServiceCatalog, serviceHref } from "./services";
import { normalizeSearchText, sectionMatches } from "./site-search";

export type SearchResult = { href: string; title: string; category: string; excerpt: string };

function snippet(text: string, words: string[]) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= 180) return clean;

  const normalized = normalizeSearchText(clean);
  const matches = words.map(word => normalized.indexOf(word)).filter(index => index >= 0);
  const match = matches.length ? Math.min(...matches) : 0;
  const start = Math.max(0, match - 45);
  const end = Math.min(clean.length, start + 180);
  return `${start ? "…" : ""}${clean.slice(start, end).trim()}${end < clean.length ? "…" : ""}`;
}

export async function findSearchResults(words: string[]): Promise<SearchResult[]> {
  if (!words.length) return [];

  const [services, catalog, articles] = await Promise.all([
    db().service.findMany({
      where: { published: true, category: { not: "methods" } },
      select: { id: true, title: true, category: true, kind: true, slug: true, href: true,
        summary: true, catalogGroup: true, content: true, audience: true, process: true },
      orderBy: [{ position: "asc" }, { title: "asc" }],
    }),
    getServiceCatalog(),
    db().article.findMany({
      where: { published: true },
      select: { id: true, slug: true, title: true, seoDescription: true, blocks: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);
  const results: (SearchResult & { score: number })[] = [];

  function add(href: string, title: string, category: string, description: string, body = description) {
    const heading = normalizeSearchText(title);
    const summary = normalizeSearchText(description);
    const content = normalizeSearchText(body);
    if (!words.every(word => heading.includes(word) || summary.includes(word) || content.includes(word))) return;

    const score = words.reduce((total, word) =>
      total + (heading.includes(word) ? 6 : summary.includes(word) ? 3 : 1), 0);
    const source = words.some(word => content.includes(word) && !heading.includes(word) && !summary.includes(word))
      ? body : description || body;
    results.push({ href, title, category, excerpt: snippet(source, words), score });
  }

  for (const service of services) {
    const href = serviceHref(service);
    if (!href) continue;
    const category = categories.find(item => item.value === service.category)?.label ?? "Услуга";
    add(href, service.title, category, service.summary,
      [service.catalogGroup, service.content, service.audience, service.process].filter(Boolean).join(" "));
  }
  for (const group of catalog) {
    for (const item of group.textItems) {
      if (group.value === "formats" && services.some(service => service.id === item.id && serviceHref(service))) continue;
      add(`/uslugi#${serviceCatalogItemId(item.id)}`, item.title, group.label, "");
    }
  }
  for (const article of articles) {
    const blocks = Array.isArray(article.blocks) ? article.blocks.filter(validBlock) : [];
    const body = blocks.flatMap(block => block.type === "text" ? [block.text] : []).join(" ");
    add(articlePath(article), article.title, "Статья", article.seoDescription, body);
  }
  for (const section of sectionMatches(words)) {
    const title = normalizeSearchText(section.label);
    const score = words.reduce((total, word) => total + (title.includes(word) ? 6 : 1), 0);
    results.push({ href: section.href, title: section.label, category: "Раздел сайта", excerpt: "", score });
  }
  return results.sort((a, b) => b.score - a.score);
}
