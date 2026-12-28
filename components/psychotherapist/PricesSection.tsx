import { getPrices } from "../../lib/prices";
import type { PriceSpecialist } from "../../lib/prices-data";
import styles from "./PricesSection.module.scss";

export default async function PricesSection({ specialist = "adult" }: { specialist?: PriceSpecialist }) {
  const content = await getPrices(specialist);
  if (specialist === "child" && !content.services.length) return null;
  return <section id="prices" className={styles.section} aria-labelledby="prices-title">
    <h2 id="prices-title" className={styles.heading}>{content.title}</h2>
    <dl className={styles.prices}>{content.services.map((service, index) => <div key={index} className={styles.row}>
      <dt><span>{service.name}</span>{service.note && <details className={styles.note}><summary aria-label={`Подробнее: ${service.name}`}>i</summary><p>{service.note}</p></details>}</dt>
      <dd><span>{service.price}</span></dd>
    </div>)}</dl>
  </section>;
}
