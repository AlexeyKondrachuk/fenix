import Link from "next/link";
import ActionLink from "../../../components/ActionLink";
import InternalLinkText from "../../../components/InternalLinkText";
import type { Service } from "../../../generated/prisma/client";
import { serviceLinkBlocks, type InternalLinkRanges } from "../../../lib/internal-link-text";
import { categories, serviceSpecialists } from "../../../lib/service-options";
import { legacyBlockId, serviceListItemKey, serviceListItems, servicePhotoUrl, type ServiceBlock } from "../../../lib/service-content";
import blockStyles from "../../styles/ServiceBlock.module.scss";
import styles from "./ServiceTemplate.module.scss";

export default function ServiceTemplate({ service, links }: { service: Service; links?: InternalLinkRanges }) {
  const { template, fields, facts: detailFacts, content, sections } = serviceLinkBlocks(service);
  const child = template === "child";
  const category = categories.find(item => item.value === service.category);
  const specialist = serviceSpecialists.find(item => item.value === service.specialist);
  const facts = detailFacts.filter(({ key }) => !child || key !== "age");
  const linked = (key: string, text: string) => <InternalLinkText text={text} ranges={links?.get(key)} />;

  function renderBlock({ id, type, value, alt, font, background, legacyItemOffsets }: ServiceBlock) {
    const appearance = { "data-font": font, "data-background": background };
    const original = legacyBlockId.exec(id);
    const blockText = (key: string, text: string, offset: number | undefined) => {
      if (!original || offset === undefined || original[1] === key) return linked(key, text);
      const inherited = (links?.get(original[1]) ?? [])
        .filter(range => range.start >= offset && range.end <= offset + text.length)
        .map(range => ({ ...range, start: range.start - offset, end: range.end - offset }));
      return <InternalLinkText text={text} ranges={[...(links?.get(key) ?? []), ...inherited]} />;
    };
    if (type === "photo") return <img key={id} className={styles.photo} src={servicePhotoUrl(value)} alt={alt ?? ""} loading="lazy" decoding="async" />;
    if (type === "list") return <ul key={id} className={styles.articleList + " " + blockStyles.block} {...appearance}>
      {serviceListItems(value).map((text, index) => <li key={index}>{blockText(serviceListItemKey(id, index), text, legacyItemOffsets?.[index])}</li>)}
    </ul>;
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
      {category && <Link className={styles.category} href={`/uslugi#${category.value}`}>{category.label}</Link>}
      <h1>{linked("title", service.title)}</h1>
      {child && fields.age && <p className={styles.age} id="service-age">Возраст: {linked("age", fields.age)}</p>}
      {service.summary?.trim() && <p className={styles.summary} id="service-summary">{linked("summary", service.summary)}</p>}
      {child && <ActionLink href="#service-booking">Записаться на приём</ActionLink>}
    </header>
    <div className={styles.layout} data-has-content={sections.length > 0 || facts.length > 0}>
      {(sections.length > 0 || facts.length > 0) && <div className={styles.content}>
        {facts.length > 0 && <dl className={styles.facts} id="service-facts">
          {facts.map(({ key, label, text }) => <div key={key} id={`service-${key}`}><dt>{label}</dt><dd>{linked(key, text)}</dd></div>)}
        </dl>}
        {sections.map(({ key, label, paragraphs }) => key === "content"
          ? <div key={key} id="service-content" className={styles.section}>{content.map(renderBlock)}</div>
          : <section key={key} id={`service-${key}`} className={styles.section}>
            <h2>{label}</h2>
            {paragraphs.map(paragraph => <p key={paragraph.key}>{linked(paragraph.key, paragraph.text)}</p>)}
          </section>)}
      </div>}
      {booking}
    </div>
  </div>;
}
