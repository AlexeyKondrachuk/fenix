import { articleSlugLimit, articleSlugPattern, titleSlug } from "../../../lib/article-slug";
import { randomUUID } from "node:crypto";
import { access, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { authorized } from "../../../lib/admin-auth";
import { articleAuthorLimit, articleId, isArticleTextColor, photoLimit, photoTypes, seoTitleLimit, seoDescriptionLimit, validBlock, videoLimit, videoTypes } from "../../../lib/articles";
import { uploadRoot } from "../../../lib/article-storage";
import { db } from "../../../lib/db";

function error(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

const validSlug = new RegExp(`^${articleSlugPattern}$`);

export async function POST(request: Request) {
  if (!await authorized()) return error("Войдите в админку.", 401);
  const type = request.headers.get("content-type")?.split(";")[0];
  if (type === "application/json") {
    const body = await request.json().catch(() => null);
    if (!body) return error("Проверьте данные статьи.");
    if (body.create === true) {
      const { id } = await db().article.create({ data: {} });
      return Response.json({ id });
    }
    const { id, title, slug: rawSlug, author, blocks, published, categoryId, seoTitle, seoDescription } = body;
    const articleBlocks: unknown = blocks;
    if (typeof id !== "string" || !articleId.test(id) || typeof title !== "string" ||
      !Array.isArray(articleBlocks) || !articleBlocks.every(validBlock) || typeof published !== "boolean") {
      return error("Проверьте данные статьи.");
    }
    if (author !== undefined && (typeof author !== "string" || author.trim().length > articleAuthorLimit || /[\r\n]/.test(author))) {
      return error(`Укажите имя автора в одной строке, до ${articleAuthorLimit} символов.`);
    }
    if (rawSlug !== undefined && typeof rawSlug !== "string") return error("Проверьте адрес статьи.");
    const requestedSlug = rawSlug?.trim().toLowerCase();
    if (requestedSlug && (requestedSlug.length > articleSlugLimit || !validSlug.test(requestedSlug) || articleId.test(requestedSlug))) {
      return error("Укажите адрес латинскими буквами, цифрами и одиночными дефисами.");
    }
    const targetIds = [...new Set(articleBlocks.flatMap(block =>
      block.type === "text" ? (block.links ?? []).map(link => link.articleId) : []))];
    if (targetIds.includes(id) || (targetIds.length && await db().article.count({
      where: { id: { in: targetIds }, published: true },
    }) !== targetIds.length)) {
      return error("Для ссылок выберите другие опубликованные статьи.");
    }
    if (seoTitle !== undefined && (typeof seoTitle !== "string" || seoTitle.trim().length > seoTitleLimit)) {
      return error(`SEO-заголовок должен быть не длиннее ${seoTitleLimit} символов.`);
    }
    if (seoDescription !== undefined && (typeof seoDescription !== "string" || seoDescription.trim().length > seoDescriptionLimit)) {
      return error(`SEO-описание должно быть не длиннее ${seoDescriptionLimit} символов.`);
    }
    const categoryIds = body.categoryIds === undefined && categoryId !== undefined
      ? (categoryId === null ? [] : [categoryId])
      : body.categoryIds;
    if (categoryIds !== undefined && (!Array.isArray(categoryIds) ||
      categoryIds.some(value => typeof value !== "string" || !articleId.test(value)) ||
      await db().articleCategory.count({ where: { id: { in: categoryIds } } }) !== categoryIds.length)) {
      return error("Проверьте выбранные категории.");
    }
    if (published && (!title.trim() || !articleBlocks.length || articleBlocks.some(block =>
      block.type === "text" ? !block.text.trim() : !block.files.length))) {
      return error("Укажите название и заполните все блоки перед публикацией.");
    }
    try {
      await Promise.all(articleBlocks.flatMap(block => block.type === "text" ? [] :
        block.files.map((file: string) => access(join(uploadRoot, id, file)))));
    } catch {
      return error("Один из файлов отсутствует. Загрузите его снова.");
    }
    try {
      return await db().$transaction(async tx => {
        const existing = await tx.article.findUnique({ where: { id }, select: { slug: true, blocks: true } });
        if (!existing) return error("Статья не найдена.", 404);
        const previousColors = new Map((Array.isArray(existing.blocks) ? existing.blocks.filter(validBlock) : [])
          .flatMap(block => block.type === "text" ? [[block.id, block.color.toLowerCase()] as const] : []));
        if (articleBlocks.some(block => block.type === "text" && !isArticleTextColor(block.color) &&
          previousColors.get(block.id) !== block.color.toLowerCase())) {
          return error("Выберите цвет текста из палитры сайта.");
        }

        const isTaken = async (slug: string) => {
          const [active, history] = await Promise.all([
            tx.article.findUnique({ where: { slug }, select: { id: true } }),
            tx.articleSlugHistory.findUnique({ where: { slug }, select: { articleId: true } }),
          ]);
          return Boolean((active && active.id !== id) || history);
        };

        let slug = requestedSlug || existing.slug;
        if (!slug && title.trim()) {
          const base = titleSlug(title);
          slug = articleId.test(base) || await isTaken(base) ? `${base}-${id}` : base;
        }
        if (slug && slug !== existing.slug) {
          if (await isTaken(slug)) return error("Этот адрес уже используется или сохранён для перенаправления.", 409);
          if (existing.slug) await tx.articleSlugHistory.create({ data: { slug: existing.slug, articleId: id } });
        }

        await tx.article.update({
          where: { id },
          data: { title: title.trim(), slug, author: author?.trim(), blocks: articleBlocks, published,
            seoTitle: seoTitle?.trim(), seoDescription: seoDescription?.trim(),
            ...(categoryIds !== undefined ? { categories: { set: categoryIds.map((id: string) => ({ id })) } } : {}) },
        });
        return Response.json({ id, slug });
      }, { isolationLevel: "Serializable" });
    } catch (cause) {
      if (cause && typeof cause === "object" && "code" in cause && ["P2002", "P2034"].includes(String(cause.code))) {
        return error("Не удалось занять адрес статьи. Проверьте его и повторите сохранение.", 409);
      }
      throw cause;
    }
  }

  const id = new URL(request.url).searchParams.get("id") ?? "";
  const photo = Object.values(photoTypes).some(mime => mime === type);
  const extension = Object.entries(photo ? photoTypes : videoTypes).find(([, mime]) => mime === type)?.[0];
  if (!extension) return error("Выберите JPG, PNG, WebP, GIF, MP4 или WebM.");
  if (!articleId.test(id) || !await db().article.findUnique({ where: { id }, select: { id: true } })) {
    return error("Статья не найдена.", 404);
  }
  const limit = photo ? photoLimit : videoLimit;
  const limitMessage = photo ? "Максимальный размер фото — 300 КБ." : "Максимальный размер видео — 50 МБ.";
  if (Number(request.headers.get("content-length")) > limit) return error(limitMessage, 413);
  const reader = request.body?.getReader();
  if (!reader) return error("Выберите файл.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return error(limitMessage, 413);
    }
    chunks.push(value);
  }
  if (!size) return error("Файл пуст.");
  const file = `${randomUUID()}.${extension}`;
  const directory = join(uploadRoot, id);
  try {
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, file), Buffer.concat(chunks), { flag: "wx" });
  } catch {
    return error("Сервер не смог сохранить файл. Попробуйте загрузить его позже.", 500);
  }
  return Response.json({ file });
}
