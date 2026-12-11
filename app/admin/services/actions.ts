"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { parseServiceBlocks, type ServiceBlock } from "../../../lib/service-content";
import { serviceImageDirectory } from "../../../lib/service-storage";
import { serviceDetailFields, serviceSeoDescriptionLimit, serviceSeoTitleLimit, serviceSpecialists, serviceSummaryLimit, serviceTemplates } from "../../../lib/service-options";
import { categories, destinations, availableAnchors, type ServiceState } from "./options";
import { getServiceAnchors } from "./anchors";

export async function saveServiceVisibility(
  target: { id: string; field: "showInCatalog" | "showInMenu" } | { category: string; subgroup: string },
  previous: { checked: boolean; error?: string },
  checked: boolean,
) {
  if (!await authorized()) redirect("/admin");

  try {
    if ("id" in target) {
      await db().service.update({
        where: { id: target.id },
        data: target.field === "showInCatalog" ? { showInCatalog: checked } : { showInMenu: checked },
      });
    } else {
      const { category, subgroup } = target;
      if (!categories.some(item => item.value === category) || subgroup.length > 120) {
        return { checked: previous.checked, error: "Раздел не найден." };
      }
      await db().serviceMenuSection.upsert({
        where: { category_subgroup: { category, subgroup } },
        create: { category, subgroup, showInMenu: checked },
        update: { showInMenu: checked },
      });
    }
  } catch {
    return { checked: previous.checked, error: "Не удалось сохранить видимость." };
  }

  revalidatePath("/admin/services");
  revalidatePath("/uslugi");
  if ("id" in target && target.field === "showInCatalog") {
    revalidatePath("/uslugi/[slug]", "page");
    revalidatePath("/sitemap.xml");
  }
  revalidatePath("/(public)", "layout");
  return { checked };
}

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

export async function saveService(id: string | null, search: string, _state: ServiceState, form: FormData): Promise<ServiceState> {
  if (!await authorized()) redirect("/admin");

  const field = (name: string) => String(form.get(name) ?? "").trim();
  const title = field("title");
  const category = field("category");
  const kind = field("kind");
  const position = Number(field("position"));
  const published = (category !== "methods" || kind === "draft") && form.get("published") === "on";
  const catalogGroup = field("catalogGroup");
  const summary = field("summary");
  const specialist = field("specialist");
  if (!title || title.length > 160 || !categories.some(item => item.value === category) ||
      !destinations.some(item => item.value === kind) || (!["methods", "formats"].includes(category) && kind === "text") || !Number.isInteger(position) ||
      position < 0 || position > 9999) {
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
  let audience = "";
  let process = "";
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
      return { error: "Укажите адрес страницы сайта, например /sections/individual-therapy." };
    }
    href = url.pathname + url.search;
  } else if (kind === "anchor") {
    href = field("anchor");
    if (!(await getServiceAnchors()).some(anchor => anchor.value === href)) {
      return { error: "Выберите раздел страницы из списка." };
    }
  } else if (kind === "draft") {
    slug = field("slug");
    seoTitle = field("seoTitle");
    seoDescription = field("seoDescription");
    if (seoTitle.length > serviceSeoTitleLimit || seoDescription.length > serviceSeoDescriptionLimit) {
      return { error: "Сократите SEO-заголовок или SEO-описание." };
    }
    const rawBlocks = field("contentBlocks");
    try {
      if (rawBlocks.length <= 250000) contentBlocks = parseServiceBlocks(JSON.parse(rawBlocks)) ?? undefined;
    } catch {
      return { error: "Проверьте блоки содержания страницы." };
    }
    if (!contentBlocks) return { error: "Заполните или удалите пустые блоки содержания страницы." };
    const photos = await Promise.all(contentBlocks.filter(block => block.type === "photo")
      .map(block => stat(join(serviceImageDirectory, block.value)).catch(() => null)));
    if (photos.some(photo => !photo?.isFile())) return { error: "Загрузите отсутствующие фото ещё раз." };
    audience = field("audience");
    process = field("process");
    const template = field("template");
    if (template && !serviceTemplates.some(item => item.value === template)) return { error: "Выберите шаблон страницы." };
    pageDetails = Object.fromEntries(serviceDetailFields.map(({ key }) => [key, field(key)]));
    if (serviceDetailFields.some(({ key, limit }) => pageDetails[key].length > limit)) {
      return { error: "Сократите текст в дополнительных полях страницы." };
    }
    if (template) pageDetails.template = template;
    if (slug.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return { error: "Проверьте адрес страницы." };
    }
    if (audience.length > 2000 || process.length > 4000 || (published && (!summary || !contentBlocks.length))) {
      return { error: "Для публикации заполните краткое описание и добавьте содержимое страницы. Проверьте длину остальных полей." };
    }
  }

  const data = { title, category, kind: category === "methods" && kind !== "draft" ? "text" : kind, position, href, slug, seoTitle, seoDescription, content, published, summary, specialist, audience, process, catalogGroup,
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
      if (!id) return transaction.service.create({ data });

      const current = await transaction.service.findUniqueOrThrow({ where: { id }, select: { slug: true, pageDetails: true } });
      const rawDetails = current.pageDetails;
      const details = rawDetails && typeof rawDetails === "object" && !Array.isArray(rawDetails) ? rawDetails : {};
      const updated = await transaction.service.update({ where: { id }, data: {
        ...data,
        pageDetails: {
          ...data.pageDetails,
          ...(kind === "draft" && Array.isArray(details.contentHeadings) ? { contentHeadings: details.contentHeadings } : {}),
          ...(kind === "draft" && Array.isArray(details.contentListItems) ? { contentListItems: details.contentListItems } : {}),
        },
      } });
      if (current.slug && current.slug !== slug) {
        await transaction.serviceSlugHistory.create({ data: { slug: current.slug, serviceId: id } });
      }
      return updated;
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return { error: "Этот адрес уже занят другой услугой." };
    }
    return { error: "Не удалось сохранить услугу. Введённые данные остались в форме." };
  }
  if (!service) return { error: "Этот адрес уже использовался другой услугой." };

  revalidatePath("/admin/services");
  revalidatePath("/uslugi");
  revalidatePath("/uslugi/[slug]", "page");
  revalidatePath("/psyhoterapevt");
  revalidatePath("/detskiy-psiholog");
  revalidatePath("/sitemap.xml");
  const query = new URLSearchParams({ id: service.id, saved: "1" });
  if (search) query.set("q", search);
  redirect(`/admin/services?${query}`);
}
