"use server";

import { stat } from "node:fs/promises";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authorized } from "../../../../lib/admin-auth";
import { db } from "../../../../lib/db";
import { trainingDirectory } from "../../../../lib/training-storage";
import { trainingPhoto } from "../../../../lib/trainings-data";
import { defaultTrainingSlides } from "../../../../lib/training-slides";

export async function saveGallery(_state: string, form: FormData) {
  if (!await authorized()) redirect("/admin");
  const photos = form.getAll("photo");
  if (photos.length !== defaultTrainingSlides.length || !photos.every(
    (file): file is string => typeof file === "string" && (!file || trainingPhoto.test(file))
  )) return "Проверьте выбранные фотографии.";
  try {
    const files = await Promise.all(photos.filter(Boolean).map(file => stat(join(trainingDirectory, file))));
    if (files.some(file => !file.isFile())) return "Загрузите фотографии заново.";
    await db().trainingGallery.upsert({ where: { id: 1 }, create: { id: 1, photos }, update: { photos } });
  } catch {
    return "Не удалось сохранить фотографии. Повторите попытку.";
  }
  revalidatePath("/psihologicheskie-treningi");
  revalidatePath("/admin/psihologicheskie-treningi/gallery");
  return "Слайдер обновлён.";
}
