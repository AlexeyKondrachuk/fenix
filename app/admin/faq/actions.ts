"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { parseServiceBlocks } from "../../../lib/service-content";
import type { FaqSpecialist } from "../../../lib/specialist-faq";

type State = { saved?: boolean; error?: string };

export async function saveFaq(specialist: FaqSpecialist, _state: State, form: FormData): Promise<State> {
  if (!await authorized()) redirect("/admin");
  if (specialist !== "adult" && specialist !== "child") return { error: "Выберите специалиста." };
  const raw = form.get("contentBlocks");
  if (typeof raw !== "string" || raw.length > 250000) return { error: "Проверьте объём текста." };
  let blocks;
  try {
    blocks = parseServiceBlocks(JSON.parse(raw));
  } catch {
    return { error: "Не удалось прочитать данные формы." };
  }
  if (!blocks || blocks.some(block => block.type !== "faq")) return { error: "Заполните заголовки, вопросы и ответы." };
  try {
    if (blocks.length) {
      await db().specialistFaq.upsert({ where: { specialist }, create: { specialist, blocks }, update: { blocks } });
    } else {
      await db().specialistFaq.deleteMany({ where: { specialist } });
    }
  } catch {
    return { error: "Не удалось сохранить вопросы. Повторите попытку." };
  }
  revalidatePath(specialist === "adult" ? "/psyhoterapevt" : "/detskiy-psiholog");
  revalidatePath("/admin/faq");
  return { saved: true };
}
