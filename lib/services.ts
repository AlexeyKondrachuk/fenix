import { cache } from "react";
import type { Service } from "../generated/prisma/client";
import { db } from "./db";
import { categories, servicePath } from "./service-options";

export function serviceHref(service: Pick<Service, "kind" | "slug" | "href">) {
  if (service.kind === "text") return null;
  if (service.kind === "draft") return service.slug ? servicePath(service.slug) : null;
  return service.href;
}

export const getPublishedServices = cache(async () => db().service.findMany({
  where: { published: true, OR: [{ category: { not: "methods" } }, { kind: "draft" }] },
  orderBy: [{ position: "asc" }, { title: "asc" }],
  select: { id: true, kind: true, href: true, slug: true, title: true, category: true, summary: true, specialist: true, catalogGroup: true },
}));

const categorySettings = cache(async () => db().serviceCategory.findMany({
  select: { slug: true, section: true, title: true, published: true, position: true },
  orderBy: { position: "asc" },
}));

export const getServiceCatalog = cache(async () => {
  const [services, settings] = await Promise.all([getPublishedServices(), categorySettings()]);
  return categories.map(category => {
    const items = services.filter(service => service.category === category.value);
    return {
      ...category,
      label: category.value === "adult" ? category.label : settings.find(item => item.section === category.value)?.title ?? category.label,
      services: items,
      textItems: category.value === "methods" || category.value === "formats" ? items : [],
    };
  }).filter(group => group.services.length);
});

export const getPublishedService = cache(async (slug: string) => db().service.findUnique({
  where: { slug, published: true, kind: "draft" },
}));

export const getServiceCategories = cache(async () => {
  const [groups, settings] = await Promise.all([getServiceCatalog(), categorySettings()]);
  return categories.flatMap(({ value }) => settings.filter(section => section.section === value).map(section => ({
    ...section,
    href: `/uslugi/category/${section.slug}`,
    items: groups.find(group => group.value === value)?.services.filter(item =>
      value !== "adult" || item.catalogGroup === section.title) ?? [],
  }))).filter(section => section.items.length || section.published);
});

export async function getServiceCategory(service: Pick<Service, "category" | "catalogGroup">) {
  if (service.catalogGroup === "__archive__") return undefined;
  return (await getServiceCategories()).find(item => item.section === service.category &&
    (item.section !== "adult" || item.title === service.catalogGroup));
}
