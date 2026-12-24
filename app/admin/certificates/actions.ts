"use server";
import { revalidatePath } from "next/cache";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { certificateDirectory, licensesContentId, type CertificateRole } from "../../../lib/certificates";
import { validCertificates } from "../../../lib/certificates-data";
import { educationSpecialists } from "../../../lib/education-specialists";
export type SaveState = { error?: string; saved?: boolean };
export async function saveCertificates(role: CertificateRole, _previous: SaveState, form: FormData): Promise<SaveState> {
  if (!await authorized()) return { error: "Сессия закончилась. Войдите в админку в новой вкладке и повторите сохранение." };
  if (role !== "adult" && role !== "child" && role !== "licenses") return { error: "Выберите специалиста." };
  const { id, path } = role === "licenses"
    ? { id: licensesContentId, path: "/medicinskiy-centr-feniks" }
    : educationSpecialists[role];
  const raw = String(form.get("content") ?? "");
  if (raw.length > 150_000) return { error: "Список документов слишком большой. Сократите названия или уберите лишние документы." };
  let content: unknown;
  try { content = JSON.parse(raw); } catch { return { error: "Не удалось прочитать форму." }; }
  if (!validCertificates(content)) return { error: "Проверьте заголовок, названия документов и годы. Год можно оставить пустым или указать в формате 2016 или 2010–2011." };
  const cleaned = { title: content.title.trim(), items: content.items.map(i => ({ ...i, title: i.title.trim() })) };
  const files = await Promise.all(cleaned.items.map(i => stat(join(certificateDirectory, i.file)).catch(() => null)));
  const missing = files.findIndex(file => !file?.isFile());
  if (missing >= 0) return { error: `Фото документа «${cleaned.items[missing].title}» не найдено. Загрузите его снова.` };
  try {
    await db().certificatesContent.upsert({ where: { id }, create: { id, content: cleaned }, update: { content: cleaned } });
  } catch { return { error: "Не удалось сохранить документы. Попробуйте ещё раз. Изменения остались в форме." }; }
  revalidatePath(path); revalidatePath(role === "licenses" ? "/admin/licenses" : "/admin/certificates");
  return { saved: true };
}
