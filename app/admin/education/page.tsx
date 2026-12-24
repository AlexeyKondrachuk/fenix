import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { getEducation } from "../../../lib/education";
import EducationEditor from "./EducationEditor";
import SpecialistTabs from "./SpecialistTabs";
import styles from "../../site.module.scss";

export const dynamic = "force-dynamic";
export default async function EducationAdmin() {
  if (!await authorized()) redirect("/admin");
  const [adult, child] = await Promise.all([getEducation("adult"), getEducation("child")]);
  return <main className={styles.content}>
    <h1>Образование и экспертность</h1>
    <SpecialistTabs adult={<EducationEditor role="adult" initial={adult} />}
      child={<EducationEditor role="child" initial={child} />} />
  </main>;
}
