import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { getSpecialistFaq } from "../../../lib/specialist-faq";
import site from "../../site.module.scss";
import FaqEditor from "./FaqEditor";

export default async function FaqPage() {
  if (!await authorized()) redirect("/admin");
  const [adult, child] = await Promise.all([getSpecialistFaq("adult"), getSpecialistFaq("child")]);
  return <main className={site.content}>
    <h1>Вопросы и ответы</h1>
    <p>Блоки появятся перед отзывами после сохранения. Для услуг и категорий добавляйте FAQ в редакторе самой страницы.</p>
    <FaqEditor adult={adult} child={child} />
  </main>;
}
