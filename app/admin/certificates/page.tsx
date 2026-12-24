import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { getCertificates } from "../../../lib/certificates";
import CertificatesEditor from "./CertificatesEditor";
import SpecialistTabs from "../education/SpecialistTabs";
import styles from "../../site.module.scss";
export const dynamic = "force-dynamic";
export default async function CertificatesAdmin() {
  if (!await authorized()) redirect("/admin");
  const [adult, child] = await Promise.all([getCertificates("adult"), getCertificates("child")]);
  return <main className={styles.content}>
    <h1>Дипломы и сертификаты</h1>
    <SpecialistTabs adult={<CertificatesEditor role="adult" initial={adult} />}
      child={<CertificatesEditor role="child" initial={child} />} />
  </main>;
}
