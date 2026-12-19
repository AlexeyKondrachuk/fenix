"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { getLinkPages, getLinkSourceBlocks, getLinkTargets } from "../../../lib/internal-links";
import { normalizeLinkText } from "../../../lib/internal-link-text";

const adminPath = "/admin/internal-links";
const sourcePath = (source: string) => `${adminPath}?source=${encodeURIComponent(source)}`;

function refreshLinks() {
  revalidatePath(adminPath);
  revalidatePath("/(public)", "layout");
}

export async function saveInternalLink(source: string, id: string | null, _state: { error?: string }, form: FormData): Promise<{ error?: string }> {
  if (!await authorized()) redirect("/admin");
  const block = String(form.get("block") ?? "");
  const phrase = normalizeLinkText(String(form.get("phrase") ?? ""));
  const start = Number(form.get("start"));
  const target = String(form.get("target") ?? "");
  const [pages, targets] = await Promise.all([getLinkPages(), getLinkTargets()]);
  if (!pages.some(page => page.source && page.value === source) || !targets.some(item => item.value === target) || target === source) {
    return { error: "Выберите другую опубликованную страницу или раздел." };
  }
  const selected = (await getLinkSourceBlocks(source)).find(item => item.key === block);
  const end = start + phrase.length;
  if (!selected || !Number.isSafeInteger(start) || start < 0 || !phrase.trim() || phrase.length > 500 ||
      normalizeLinkText(selected.text).slice(start, end) !== phrase) {
    return { error: "Выделите фразу длиной до 500 символов в актуальном тексте." };
  }
  const overlaps = (range: { start: number; end: number }) => range.start < end && start < range.end;
  if (selected.occupied?.some(overlaps)) return { error: "В выделенной фразе уже есть ссылка." };
  try {
    const saved = await db().$transaction(async transaction => {
      const links = await transaction.internalLink.findMany({ where: { source, block } });
      if (links.some(link => link.id !== id && overlaps({ start: link.start, end: link.start + link.phrase.length }))) return false;
      const data = { source, block, start, phrase, target };
      if (id) return (await transaction.internalLink.updateMany({ where: { id, source }, data })).count === 1;
      await transaction.internalLink.create({ data });
      return true;
    }, { isolationLevel: "Serializable" });
    if (!saved) return { error: "На этом месте уже есть ссылка или редактируемая ссылка была удалена." };
  } catch {
    return { error: "Не удалось сохранить ссылку. Попробуйте ещё раз." };
  }
  refreshLinks();
  redirect(sourcePath(source) + "&notice=link");
}

export async function deleteInternalLink(source: string, id: string, fromOverview: boolean) {
  if (!await authorized()) redirect("/admin");
  await db().internalLink.deleteMany({ where: { source, id } });
  refreshLinks();
  redirect(fromOverview ? adminPath + "?notice=removed" : sourcePath(source) + "&notice=removed");
}
