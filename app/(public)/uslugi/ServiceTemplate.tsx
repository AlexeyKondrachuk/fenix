import Link from "next/link";
import ActionLink from "../../../components/ActionLink";
import InternalLinkText from "../../../components/InternalLinkText";
import type { Service } from "../../../generated/prisma/client";
import { serviceLinkBlocks, type InternalLinkRanges, type LinkBlock } from "../../../lib/internal-link-text";
import { categories, serviceSpecialists } from "../../../lib/service-options";
import styles from "./ServiceTemplate.module.scss";

export default function ServiceTemplate({ service, links }: { service: Service; links?: InternalLinkRanges }) {
  const { template, fields, facts: detailFacts, sections } = serviceLinkBlocks(service);
  const child = template === "child";
  const category = categories.find(item => item.value === service.category);
  const specialist = serviceSpecialists.find(item => item.value === service.specialist);
  const facts = detailFacts.filter(({ key }) => !child || key !== "age");
  const rawDetails = service.pageDetails;
  const details = rawDetails && typeof rawDetails === "object" && !Array.isArray(rawDetails) ? rawDetails : {};
  const headings = new Set(Array.isArray(details.contentHeadings) ? details.contentHeadings : []);
  const listItems = new Set(Array.isArray(details.contentListItems) ? details.contentListItems : []);
  const linked = (key: string, text: string) => <InternalLinkText text={text} ranges={links?.get(key)} />;
  function contentParagraph({ key, text }: LinkBlock) {
    const ranges = links?.get(key) ?? [];
    type Chunk = { start: number; end: number; kind: "heading" | "item" | "paragraph" };
    const chunks: Chunk[] = [];
    let start = 0;
    let offset = 0;
    for (const line of text.split("\n")) {
      const colon = line.indexOf(":") + 1;
      const heading = headings.has(line.trim()) ? line.length : colon && headings.has(line.slice(0, colon).trim()) ? colon : 0;
      const kind = heading ? "heading" : listItems.has(line.trim()) ? "item" : null;
      if (kind) {
        if (start < offset) chunks.push({ start, end: offset, kind: "paragraph" });
        const end = offset + (heading || line.length);
        chunks.push({ start: offset, end, kind });
        start = end + Number(end === offset + line.length);
      }
      offset += line.length + 1;
    }
    if (!chunks.length || ranges.some(range => chunks.some(chunk => range.start < chunk.end && range.end > chunk.end))) {
      return <p key={key}>{linked(key, text)}</p>;
    }
    if (start < text.length) chunks.push({ start, end: text.length, kind: "paragraph" });
    const renderText = (chunk: Chunk) => <InternalLinkText text={text.slice(chunk.start, chunk.end)}
        ranges={ranges.filter(range => range.start >= chunk.start && range.end <= chunk.end)
          .map(range => ({ ...range, start: range.start - chunk.start, end: range.end - chunk.start }))} />;
    return chunks.flatMap((chunk, index) => {
      const chunkKey = `${key}:${chunk.start}`;
      if (chunk.kind === "item") {
        if (chunks[index - 1]?.kind === "item") return [];
        const remaining = chunks.slice(index);
        const nextBlock = remaining.findIndex(item => item.kind !== "item");
        const items = nextBlock < 0 ? remaining : remaining.slice(0, nextBlock);
        return [<ul className={styles.articleList} key={chunkKey}>
          {items.map(item => <li key={item.start}>{renderText(item)}</li>)}
        </ul>];
      }
      const Tag = chunk.kind === "heading" ? "h3" : "p";
      return [<Tag key={chunkKey}>{renderText(chunk)}</Tag>];
    });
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
        {sections.map(({ key, label, paragraphs }) => <section key={key} id={`service-${key}`} className={styles.section}>
          <h2>{label}</h2>
          {key === "content" && (headings.size || listItems.size) ? paragraphs.flatMap(contentParagraph)
            : paragraphs.map(paragraph => <p key={paragraph.key}>{linked(paragraph.key, paragraph.text)}</p>)}
        </section>)}
      </div>}
      {booking}
    </div>
  </div>;
}
