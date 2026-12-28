import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { getPrices } from "../../../lib/prices";
import PricesEditor from "./PricesEditor";
import SpecialistTabs from "../education/SpecialistTabs";
import styles from "../../site.module.scss";

export const dynamic = "force-dynamic";
export default async function PricesAdmin() {
  if (!await authorized()) redirect("/admin");
  const [adult, child] = await Promise.all([getPrices("adult"), getPrices("child")]);
  return <main className={styles.content}>
    <h1>Стоимость услуг</h1>
    <SpecialistTabs adult={<PricesEditor specialist="adult" initial={adult} />}
      child={<PricesEditor specialist="child" initial={child} />} />
  </main>;
}
