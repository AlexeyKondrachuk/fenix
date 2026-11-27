import Link from "next/link";
import type { getPublishedServices } from "../../../lib/services";
import { serviceHref } from "../../../lib/services";
import styles from "./services.module.scss";

export default function ServiceCards({ services, category }: {
  services: Awaited<ReturnType<typeof getPublishedServices>>;
  category: string;
}) {
  if (!services.length) return null;
  return <ul className={styles.cards}>
    {services.map(service => {
      const href = serviceHref(service);
      return href && <li key={service.id}>
        <Link href={href} className={styles.card} data-category={category}>
          <div><h3>{service.title}</h3>{service.summary && <p>{service.summary}</p>}</div>
          <span className={styles.arrow} aria-hidden="true">↗</span>
        </Link>
      </li>;
    })}
  </ul>;
}
