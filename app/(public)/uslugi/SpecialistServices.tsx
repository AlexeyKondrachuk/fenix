import { getPublishedServices } from "../../../lib/services";
import ServiceCards from "./ServiceCards";
import styles from "./services.module.scss";

export default async function SpecialistServices({ specialist }: { specialist: "adult" | "child" }) {
  const services = (await getPublishedServices()).filter(service => service.specialist === specialist && !service.catalogGroup);
  if (!services.length) return null;

  return <section className={styles.group} aria-labelledby="specialist-services">
    <h2 id="specialist-services">Услуги специалиста</h2>
    <ServiceCards services={services} category={specialist} />
  </section>;
}
