"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { parseServiceBlocks, type ServiceBlock } from "../../../lib/service-content";
import { serviceImageDirectory } from "../../../lib/service-storage";
import { serviceSeoDescriptionLimit, serviceSeoTitleLimit, serviceSpecialists, serviceSummaryLimit, serviceTemplates } from "../../../lib/service-options";
import { categories, destinations, availableAnchors, type ServiceState } from "./options";
import { getServiceAnchors } from "./anchors";
import { getPageOptions } from "./page-options";

export async function createServiceAnchor(_state: ServiceState, form: FormData): Promise<ServiceState> {
  if (!await authorized()) redirect("/admin");
  const href = String(form.get("anchor") ?? "");
  if (!availableAnchors.some(anchor => anchor.value === href)) {
    return { error: "Выберите страницу и блок из списка." };
  }
  try {
    await db().serviceAnchor.upsert({ where: { href }, create: { href }, update: {} });
  } catch {
    return { error: "Не удалось создать якорь." };
  }
  revalidatePath(href.split("#")[0]);
  revalidatePath("/admin/services");
  return { saved: true };
}

async function readBlocks(raw: string): Promise<{ blocks: ServiceBlock[] } | { error: string }> {
  if (raw.length > 250000) return { error: "Содержание страницы слишком большое." };
  let blocks;
  try {
    blocks = parseServiceBlocks(JSON.parse(raw));
  } catch {
    return { error: "Проверьте блоки содержания страницы." };
  }
  if (!blocks) return { error: "Заполните или удалите пустые блоки содержания страницы." };
  const photos = await Promise.all(blocks.filter(block => block.type === "photo")
    .map(block => stat(join(serviceImageDirectory, block.value)).catch(() => null)));
  if (photos.some(photo => !photo?.isFile())) return { error: "Загрузите отсутствующие фото ещё раз." };
  return { blocks };
}

export async function saveService(id: string | null, search: string, _state: ServiceState, form: FormData): Promise<ServiceState> {
  if (!await authorized()) redirect("/admin");

  const field = (name: string) => String(form.get(name) ?? "").trim();
  const title = field("title");
  const category = field("category");
  const kind = field("kind");
  const position = Number(field("position"));
  const published = (category !== "methods" || kind === "draft") && field("intent") === "publish";
  const catalogGroup = category === "adult" ? field("catalogGroup") : "";
  if (catalogGroup && !await db().serviceCategory.findFirst({ where: { section: "adult", title: catalogGroup } })) return { error: "Выберите категорию." };
  const summary = field("summary");
  const specialist = field("specialist");
  if (!title || title.length > 160 || !categories.some(item => item.value === category) ||
      !destinations.some(item => item.value === kind) || !Number.isInteger(position) ||
      position < 1 || position > 9999) {
    return { error: "Проверьте название, раздел, назначение и порядок." };
  }
  if (summary.length > serviceSummaryLimit(category) || catalogGroup.length > 120 || (specialist && !serviceSpecialists.some(item => item.value === specialist))) {
    return { error: "Проверьте краткое описание и специалиста." };
  }

  let href: string | null = null;
  let slug: string | null = null;
  let seoTitle = "";
  let seoDescription = "";
  let content: string | null = null;
  let contentBlocks: ServiceBlock[] | undefined;
  let pageDetails: Record<string, string> = {};
  if (category === "methods" && kind !== "draft") {
    content = field("content");
    if (content.length > 40000) return { error: "Описание метода слишком длинное." };
  } else if (kind === "page") {
    const path = field("href");
    const origin = "https://fenix.invalid";
    const url = URL.parse(path, origin);
    if (!path.startsWith("/") || path.startsWith("//") || /[\\\s]/.test(path) || path.length > 500 ||
        !url || url.origin !== origin || url.hash || /^\/(admin|api|_next)(\/|$)/i.test(url.pathname)) {
      return { error: "Выберите страницу сайта из списка." };
    }
    const pages = await getPageOptions(id);
    if (!pages.some(group => group.items.some(item => item.href === path))) {
      const existing = id && await db().service.findFirst({ where: { id, kind: "page", href: path }, select: { id: true } });
      if (!existing) return { error: "Страница недоступна. Обновите список и выберите другую страницу." };
    }
    href = url.pathname + url.search;
  } else if (kind === "anchor") {
    href = field("anchor");
    if (!(await getServiceAnchors()).some(anchor => anchor.value === href)) {
      return { error: "Выберите раздел страницы из списка." };
    }
  } else if (kind === "draft") {
    slug = field("slug") || (published ? "" : `draft-${crypto.randomUUID()}`);
    seoTitle = field("seoTitle");
    seoDescription = field("seoDescription");
    if (seoTitle.length > serviceSeoTitleLimit || seoDescription.length > serviceSeoDescriptionLimit) {
      return { error: "Сократите SEO-заголовок или SEO-описание." };
    }
    const result = await readBlocks(field("contentBlocks"));
    if ("error" in result) return result;
    contentBlocks = result.blocks;
    const template = field("template");
    if (template && !serviceTemplates.some(item => item.value === template)) return { error: "Выберите шаблон страницы." };
    if (template) pageDetails.template = template;
    if (slug.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return { error: "Проверьте адрес страницы." };
    }
    if (published && !contentBlocks.length) {
      return { error: "Для публикации добавьте хотя бы один блок в «Содержание страницы»." };
    }
  }

  const data = { title, category, kind: category === "methods" && kind !== "draft" ? "text" : kind, position, href, slug, seoTitle, seoDescription, content, published, summary, specialist, catalogGroup,
    pageDetails: { ...pageDetails, ...(contentBlocks ? { contentBlocks } : {}) },
  };
  let service;
  try {
    service = await db().$transaction(async transaction => {
      if (slug) {
        const previousOwner = await transaction.serviceSlugHistory.findUnique({ where: { slug } });
        if (previousOwner && previousOwner.serviceId !== id) return null;
        if (previousOwner) await transaction.serviceSlugHistory.delete({ where: { slug } });
      }
      const previous = id ? await transaction.service.findUniqueOrThrow({ where: { id },
        select: { category: true, catalogGroup: true, position: true, slug: true, pageDetails: true, published: true },
      }) : null;
      if (catalogGroup && !await transaction.serviceCategory.findFirst({ where: { title: catalogGroup, section: "adult" } })) {
        throw new Error("Category changed");
      }
      if (previous) {
        await transaction.service.updateMany({
          where: { category: previous.category, catalogGroup: previous.catalogGroup, position: { gt: previous.position } },
          data: { position: { decrement: 1 } },
        });
      }
      const siblings = { category, catalogGroup, ...(id ? { id: { not: id } } : {}) };
      data.position = Math.min(position, 1 + await transaction.service.count({ where: siblings }));
      await transaction.service.updateMany({
        where: { ...siblings, position: { gte: data.position } }, data: { position: { increment: 1 } },
      });
      if (!id || !previous) {
        const created = await transaction.service.create({ data });
        return { id: created.id, wasPublished: false };
      }

      const current = previous;
      const rawDetails = current.pageDetails;
      const details = rawDetails && typeof rawDetails === "object" && !Array.isArray(rawDetails) ? rawDetails : {};
      const updated = await transaction.service.update({ where: { id }, data: {
        ...data,
        pageDetails: {
          ...Object.fromEntries(["age", "format", "duration", "price", "preparation"].flatMap(key =>
            typeof details[key] === "string" ? [[key, details[key]]] : [])),
          ...data.pageDetails,
          ...(kind === "draft" && Array.isArray(details.contentHeadings) ? { contentHeadings: details.contentHeadings } : {}),
          ...(kind === "draft" && Array.isArray(details.contentListItems) ? { contentListItems: details.contentListItems } : {}),
        },
      } });
      if (current.slug && current.slug !== slug) {
        await transaction.serviceSlugHistory.create({ data: { slug: current.slug, serviceId: id } });
      }
      return { id: updated.id, wasPublished: current.published };
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return { error: "Этот адрес уже занят другой услугой." };
    }
    return { error: "Не удалось сохранить услугу. Введённые данные остались в форме." };
  }
  if (!service) return { error: "Этот адрес уже использовался другой услугой." };

  revalidatePath("/admin/services");
  revalidatePath("/(public)", "layout");
  revalidatePath("/admin/statistics");
  revalidatePath("/uslugi");
  revalidatePath("/uslugi/[slug]", "page");
  revalidatePath("/psyhoterapevt");
  revalidatePath("/detskiy-psiholog");
  revalidatePath("/sitemap.xml");
  const notice = service.wasPublished
    ? published ? "updated" : "withdrawn"
    : published ? "published" : "draft";
  const query = new URLSearchParams({ id: service.id, notice });
  if (notice === "published" || notice === "withdrawn") query.set("serviceTitle", title);
  if (category === "methods") query.set("method", "1");
  if (search) query.set("q", search);
  redirect(`/admin/services?${query}`);
}

export async function saveCategory(existing: string | null, _state: ServiceState, form: FormData): Promise<ServiceState> {
  if (!await authorized()) redirect("/admin");
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const slug = existing ?? field("slug");
  const title = field("title");
  const seoTitle = field("seoTitle");
  const seoDescription = field("seoDescription");
  if (seoTitle.length > serviceSeoTitleLimit || seoDescription.length > serviceSeoDescriptionLimit) {
    return { error: "Сократите SEO-заголовок или SEO-описание." };
  }
  const result = await readBlocks(field("contentBlocks"));
  if ("error" in result) return result;
  const contentBlocks = result.blocks;
  const description = contentBlocks.filter(block => block.type !== "photo").map(block => block.value).join("\n\n");
  const published = field("intent") === "publish";
  if (!title || title === "__archive__" || title.length > 120 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) {
    return { error: "Проверьте название и адрес категории." };
  }
  try {
    await db().$transaction(async tx => {
      const current = existing ? await tx.serviceCategory.findUniqueOrThrow({ where: { slug } }) : null;
      const section = current?.section ?? "adult";
      const siblings = await tx.serviceCategory.findMany({
        where: { section, slug: { not: slug } }, orderBy: { position: "asc" },
      });
      if (published && !contentBlocks.length && !await tx.service.count({ where: {
        category: section, catalogGroup: section === "adult" ? (current?.title ?? title) : "", published: true,
      } })) throw new Error("empty-page");
      const position = Math.min(siblings.length + 1, Math.max(1, Number(field("position")) || 1));
      for (const [index, sibling] of siblings.entries()) {
        const rank = index + 1 < position ? index + 1 : index + 2;
        if (rank !== sibling.position) await tx.serviceCategory.update({ where: { slug: sibling.slug }, data: { position: rank } });
      }
      const data = { title, description, contentBlocks, seoTitle, seoDescription, published, position };
      if (!current) await tx.serviceCategory.create({ data: { ...data, section, slug } });
      else {
        await tx.serviceCategory.update({ where: { slug }, data });
        if (section === "adult" && current.title !== title) await tx.service.updateMany({
          where: { category: section, catalogGroup: current.title }, data: { catalogGroup: title },
        });
      }
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error instanceof Error && error.message === "empty-page") return { error: "Для публикации добавьте описание или опубликуйте услугу в категории." };
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return { error: "Название или адрес уже заняты." };
    return { error: "Не удалось сохранить категорию. Попробуйте ещё раз." };
  }
  revalidatePath("/admin/services");
  revalidatePath("/admin/statistics");
  revalidatePath("/(public)", "layout");
  revalidatePath("/sitemap.xml");
  redirect(`/admin/services?category=${slug}&notice=${published ? "categoryLive" : "categorySaved"}`);
}
