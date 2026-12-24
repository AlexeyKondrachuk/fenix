import { db } from "./db";
import { trainingPhoto } from "./trainings-data";
import { defaultTrainingSlides } from "./training-slides";

export async function getTrainingGallery() {
  const saved = (await db().trainingGallery.findUnique({ where: { id: 1 } }))?.photos;
  return defaultTrainingSlides.map((photo, index) => {
    const file = Array.isArray(saved) ? saved[index] : null;
    return {
      file: typeof file === "string" && trainingPhoto.test(file) ? file : "",
      src: typeof file === "string" && trainingPhoto.test(file) ? `/api/training-images/${file}` : photo.src,
      alt: file ? `Фотография тренингов ${index + 1}` : photo.alt,
      unoptimized: Boolean(file) || index === 0,
    };
  });
}
