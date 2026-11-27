"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { serviceSpecialists } from "../../../lib/service-options";
import { categories, destinations, availableAnchors, type ServiceState } from "./options";
import { getServiceAnchors } from "./anchors";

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

export async function saveService(id: string | null, _state: ServiceState, form: FormData): Promise<ServiceState> {
  if (!await authorized()) redirect("/admin");

  const field = (name: string) => String(form.get(name) ?? "").trim();
  const title = field("title");
  const category = field("category");
  const kind = field("kind");
  const position = Number(field("position"));
  const published = category !== "methods" && form.get("published") === "on";
  const catalogGroup = field("catalogGroup");
  const summary = field("summary");
  const specialist = field("specialist");
  if (!title || title.length > 160 || !categories.some(item => item.value === category) ||
      !destinations.some(item => item.value === kind) || (!["methods", "formats"].includes(category) && kind === "text") || !Number.isInteger(position) ||
      position < 0 || position > 9999) {
    return { error: "Проверьте название, раздел, назначение и порядок." };
  }
  if (summary.length > 300 || catalogGroup.length > 120 || (specialist && !serviceSpecialists.some(item => item.value === specialist))) {
    return { error: "Проверьте краткое описание и специалиста." };
  }

  let href: string | null = null;
  let slug: string | null = null;
  let content: string | null = null;
  let audience = "";
  let process = "";
  if (category === "methods") {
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
    content = field("content");
    audience = field("audience");
    process = field("process");
    if (slug.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || content.length > 40000) {
      return { error: "Проверьте адрес страницы и длину текста." };
    }
    if (audience.length > 2000 || process.length > 4000 || (published && (!summary || !content))) {
      return { error: "Для публикации заполните краткое описание и текст страницы. Проверьте длину остальных полей." };
    }
  }

  const data = { title, category, kind: category === "methods" ? "text" : kind, position, href, slug, content, published, summary, specialist, audience, process, catalogGroup };
  let service;
  try {
    service = id
      ? await db().service.update({ where: { id }, data })
      : await db().service.create({ data });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return { error: "Этот адрес уже занят другой услугой." };
    }
    return { error: "Не удалось сохранить услугу. Введённые данные остались в форме." };
  }

  revalidatePath("/admin/services");
  revalidatePath("/uslugi");
  revalidatePath("/uslugi/[slug]", "page");
  revalidatePath("/psyhoterapevt");
  revalidatePath("/detskiy-psiholog");
  revalidatePath("/sitemap.xml");
  redirect(`/admin/services?id=${service.id}&saved=1`);
}
