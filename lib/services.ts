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
  where: { published: true, category: { not: "methods" } },
  orderBy: [{ position: "asc" }, { title: "asc" }],
  select: { id: true, kind: true, href: true, slug: true, title: true, category: true, summary: true, specialist: true, catalogGroup: true },
}));

export const getCatalogMethods = cache(async () => db().service.findMany({
  where: { category: "methods", kind: "text" },
  orderBy: [{ position: "asc" }, { title: "asc" }],
  select: { id: true, title: true },
}));

const profileServiceIds = new Set([
  "service-adult-individual",
  "service-child-consultation",
  "service-child-neuropsychology",
]);

export const getServiceCatalog = cache(async () => {
  const [services, methods] = await Promise.all([getPublishedServices(), getCatalogMethods()]);
  return categories.map(category => ({
    ...category,
    services: services.filter(service => service.category === category.value && !profileServiceIds.has(service.id))
      .map(service => service.category === "child" && service.catalogGroup === "Запросы детского психолога"
        ? { ...service, catalogGroup: "" } : service),
    textItems: category.value === "methods" ? methods : category.value === "formats"
      ? services.filter(service => service.category === "formats") : [],
  })).filter(group => group.services.length || group.textItems.length);
});

export const getPublishedService = cache(async (slug: string) => db().service.findUnique({
  where: { slug, published: true, kind: "draft", category: { not: "methods" } },
}));
