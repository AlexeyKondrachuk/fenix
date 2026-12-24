import Link from "next/link";
import InternalLinkText from "../../../components/InternalLinkText";
import { normalizeLinkText, type InternalLinkRanges } from "../../../lib/internal-link-text";
import { serviceCatalogItemId } from "../../../lib/service-options";
import type { getPublishedServices } from "../../../lib/services";
import { serviceHref } from "../../../lib/services";
import styles from "./services.module.scss";

export default function ServiceCards({ services, category, links }: {
  services: Pick<Awaited<ReturnType<typeof getPublishedServices>>[number], "id" | "title" | "summary" | "kind" | "slug" | "href">[];
  category: string;
  links?: InternalLinkRanges;
}) {
  if (!services.length) return null;
  return <ul className={styles.cards}>
    {services.map(service => {
      const href = serviceHref(service);
      if (service.kind === "text") return <li key={service.id} id={serviceCatalogItemId(service.id)}>
        <div className={styles.card} data-category={category}>
          <div><h3>{service.title}</h3>{service.summary && <p>{service.summary}</p>}</div>
        </div>
      </li>;
      const ranges = links?.get(service.id);
      const summary = normalizeLinkText(service.summary);
      const hasInlineLink = ranges?.some(range => summary.slice(range.start, range.end) === range.phrase);
      return href && <li key={service.id} id={serviceCatalogItemId(service.id)}>
        {hasInlineLink ? <div className={styles.card} data-category={category}>
          <div>
            <h3><Link href={href}>{service.title}</Link></h3>
            <p><InternalLinkText text={summary} ranges={ranges} /></p>
          </div>
          <span className={styles.arrow} aria-hidden="true">↗</span>
        </div> : <Link href={href} className={styles.card} data-category={category}>
          <div><h3>{service.title}</h3>{service.summary && <p>{service.summary}</p>}</div>
          <span className={styles.arrow} aria-hidden="true">↗</span>
        </Link>}
      </li>;
    })}
  </ul>;
}
