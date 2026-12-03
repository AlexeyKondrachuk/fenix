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
  select: { id: true, kind: true, href: true, slug: true, title: true, category: true, summary: true, specialist: true, catalogGroup: true, showInMenu: true },
}));

export const getCatalogMethods = cache(async () => db().service.findMany({
  where: { category: "methods", OR: [{ kind: "text" }, { kind: "draft", published: true }] },
  orderBy: [{ position: "asc" }, { title: "asc" }],
  select: { id: true, title: true, summary: true, catalogGroup: true, showInMenu: true, kind: true, slug: true, href: true },
}));

const profileServiceIds = new Set([
  "service-adult-individual",
  "service-child-consultation",
  "service-child-neuropsychology",
]);

export function serviceCatalogGroup({ category, catalogGroup }: Pick<Service, "category" | "catalogGroup">) {
  return category === "child" && catalogGroup === "Запросы детского психолога" ? "" : catalogGroup;
}

export const getHiddenServiceMenuSections = cache(async () => db().serviceMenuSection.findMany({
  where: { showInMenu: false },
}));

export const getServiceCatalog = cache(async (forMenu = false) => {
  const [services, methods] = await Promise.all([getPublishedServices(), getCatalogMethods()]);
  const hiddenSections = forMenu ? await getHiddenServiceMenuSections() : [];
  const isHidden = (category: string, subgroup: string) =>
    hiddenSections.some(section => section.category === category && section.subgroup === subgroup);
  const visibleServices = services
    .map(service => ({ ...service, catalogGroup: serviceCatalogGroup(service) }))
    .filter(service => !forMenu || (service.showInMenu && !isHidden(service.category, service.catalogGroup)));

  return categories.map(category => ({
    ...category,
    services: visibleServices.filter(service => service.category === category.value && (forMenu || !profileServiceIds.has(service.id))),
    textItems: category.value === "methods" ? methods.filter(method => !forMenu || method.showInMenu) : category.value === "formats"
      ? visibleServices.filter(service => service.category === "formats") : [],
  })).filter(group => forMenu ? !isHidden(group.value, "") : group.services.length || group.textItems.length);
});

export const getPublishedService = cache(async (slug: string) => db().service.findUnique({
  where: { slug, published: true, kind: "draft" },
}));
