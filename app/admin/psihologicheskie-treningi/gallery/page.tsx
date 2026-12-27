import Link from "next/link";
import { redirect } from "next/navigation";
import { authorized } from "../../../../lib/admin-auth";
import { getTrainingGallery } from "../../../../lib/training-gallery";
import site from "../../../site.module.scss";
import GalleryEditor from "./GalleryEditor";

export default async function GalleryPage() {
  if (!await authorized()) redirect("/admin");
  return <main className={site.content}>
    <Link href="/admin/psihologicheskie-treningi">← Все тренинги</Link>
    <h1>Слайдер тренингов</h1>
    <p>Замените фотографии в верхней части страницы «Тренинги» и сохраните изменения.</p>
    <GalleryEditor slides={await getTrainingGallery()} />
  </main>;
}
