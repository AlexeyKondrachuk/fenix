import Link from "next/link";
import ActionLink from "../../../components/ActionLink";
import InternalLinkText from "../../../components/InternalLinkText";
import type { Service } from "../../../generated/prisma/client";
import { serviceLinkBlocks, type InternalLinkRanges } from "../../../lib/internal-link-text";
import { getServiceCategory } from "../../../lib/services";
import { categories, serviceSpecialists } from "../../../lib/service-options";
import ContentBlocks from "./ContentBlocks";
import styles from "./ServiceTemplate.module.scss";

export default async function ServiceTemplate({ service, links }: { service: Service; links?: InternalLinkRanges }) {
  const { template, content } = serviceLinkBlocks(service);
  const child = template === "child";
  const category = categories.find(item => item.value === service.category);
  const section = await getServiceCategory(service);
  const specialist = serviceSpecialists.find(item => item.value === service.specialist);
  const linked = (key: string, text: string) => <InternalLinkText text={text} ranges={links?.get(key)} />;

  const booking = <aside id="service-booking" className={styles.booking}>
    <h2>Запись на приём</h2>
    {specialist && <p><Link href={specialist.href}>{specialist.label}</Link></p>}
    <ActionLink href="/contacts">Связаться с центром</ActionLink>
  </aside>;

  return <div className={styles.template} data-template={template} data-category={service.category}>
    <header className={styles.hero}>
      {category && <Link className={styles.category} href={section?.published ? section.href : `/uslugi#${category.value}`}>{section?.title ?? category.label}</Link>}
      <h1>{linked("title", service.title)}</h1>
      {service.summary?.trim() && <p className={styles.summary} id="service-summary">{linked("summary", service.summary)}</p>}
      {child && <ActionLink href="#service-booking">Записаться на приём</ActionLink>}
    </header>
    <div className={styles.layout} data-has-content={content.length > 0}>
      {content.length > 0 && <div className={styles.content}>
        <div id="service-content" className={styles.section}><ContentBlocks content={content} links={links} child={child} /></div>
      </div>}
      {booking}
    </div>
  </div>;
}
