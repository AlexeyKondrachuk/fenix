import Link from "next/link";
import ActionLink from "../../../components/ActionLink";
import InternalLinkText from "../../../components/InternalLinkText";
import type { Service } from "../../../generated/prisma/client";
import { serviceLinkBlocks, type InternalLinkRanges } from "../../../lib/internal-link-text";
import { getServiceCategory } from "../../../lib/services";
import { categories, serviceSpecialists } from "../../../lib/service-options";
import { serviceBlockAppearance, legacyBlockId, serviceListItemKey, serviceListItems, servicePhotoUrl, type ServiceBlock } from "../../../lib/service-content";
import blockStyles from "../../styles/ServiceBlock.module.scss";
import styles from "./ServiceTemplate.module.scss";

export default async function ServiceTemplate({ service, links }: { service: Service; links?: InternalLinkRanges }) {
  const { template, content } = serviceLinkBlocks(service);
  const child = template === "child";
  const category = categories.find(item => item.value === service.category);
  const section = await getServiceCategory(service);
  const specialist = serviceSpecialists.find(item => item.value === service.specialist);
  const linked = (key: string, text: string) => <InternalLinkText text={text} ranges={links?.get(key)} />;

  function renderBlock(block: ServiceBlock) {
    const { id, type, value, alt, legacyItemOffsets } = block;
    const appearance = serviceBlockAppearance(block);
    const original = legacyBlockId.exec(id);
    const blockText = (key: string, text: string, offset: number | undefined) => {
      if (!original || offset === undefined || original[1] === key) return linked(key, text);
      const inherited = (links?.get(original[1]) ?? [])
        .filter(range => range.start >= offset && range.end <= offset + text.length)
        .map(range => ({ ...range, start: range.start - offset, end: range.end - offset }));
      return <InternalLinkText text={text} ranges={[...(links?.get(key) ?? []), ...inherited]} />;
    };
    if (type === "photo") return <img key={id} className={styles.photo} src={servicePhotoUrl(value)} alt={alt ?? ""} loading="lazy" decoding="async" />;
    const List = block.ordered ? "ol" : "ul";
    if (type === "list") return <List key={id} className={styles.articleList + " " + blockStyles.block} {...appearance}>
      {serviceListItems(value).map((text, index) => <li key={index}>{blockText(serviceListItemKey(id, index), text, legacyItemOffsets?.[index])}</li>)}
    </List>;
    const Tag = type === "h2" || type === "h3" ? type : "p";
    return <Tag key={id} className={blockStyles.block} {...appearance}>{blockText(id, value, Number(original?.[2] ?? 0))}</Tag>;
  }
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
        <div id="service-content" className={styles.section}>{content.map(renderBlock)}</div>
      </div>}
      {booking}
    </div>
  </div>;
}
