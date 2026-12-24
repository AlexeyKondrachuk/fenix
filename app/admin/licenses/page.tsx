import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { getCertificates } from "../../../lib/certificates";
import CertificatesEditor from "../certificates/CertificatesEditor";
import styles from "../../site.module.scss";

export default async function LicensesAdmin() {
  if (!await authorized()) redirect("/admin");
  return <main className={styles.content}>
    <h1>Слайдер лицензий</h1>
    <p>Загрузите фотографии лицензий для страницы «О центре».</p>
    <CertificatesEditor role="licenses" initial={await getCertificates("licenses")} />
  </main>;
}
