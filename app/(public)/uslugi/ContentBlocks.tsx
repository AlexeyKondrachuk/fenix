import InternalLinkText from "../../../components/InternalLinkText";
import Faq, { FaqSchema } from "../../../components/Faq";
import type { InternalLinkRanges } from "../../../lib/internal-link-text";
import { serviceBlockAppearance, legacyBlockId, serviceListItemKey, serviceListItems, servicePhotoUrl, type ServiceBlock } from "../../../lib/service-content";
import blockStyles from "../../styles/ServiceBlock.module.scss";
import styles from "./ServiceTemplate.module.scss";

export default function ContentBlocks({ content, links, child }: { content: ServiceBlock[]; links?: InternalLinkRanges; child?: boolean }) {
  const linked = (key: string, text: string) => <InternalLinkText text={text} ranges={links?.get(key)} />;
  function renderBlock(block: ServiceBlock) {
    const { id, type, value, alt, legacyItemOffsets } = block;
    if (type === "faq") return <Faq key={id} block={block} child={child} />;
    const appearance = serviceBlockAppearance(block);
    const original = legacyBlockId.exec(id);
    const blockText = (key: string, text: string, offset: number | undefined) => {
      if (!original || offset === undefined || original[1] === key) return linked(key, text);
      const inherited = (links?.get(original[1]) ?? [])
        .filter(range => range.start >= offset && range.end <= offset + text.length)
        .map(range => ({ ...range, start: range.start - offset, end: range.end - offset }));
      return <InternalLinkText text={text} ranges={[...(links?.get(key) ?? []), ...inherited]} />;
    };
    if (type === "photo") return <figure key={id} className={styles.photo}
      data-align={block.align ?? "left"} data-wrap={block.wrap}
      style={{ inlineSize: block.photoWidth ? `${block.photoWidth}%` : undefined }}>
      <img src={servicePhotoUrl(value)} alt={alt ?? ""} loading="lazy" decoding="async" />
      {block.caption && <figcaption>{block.caption}</figcaption>}
    </figure>;
    const List = block.ordered ? "ol" : "ul";
    if (type === "list") return <List key={id} className={styles.articleList + " " + blockStyles.block} {...appearance}>
      {serviceListItems(value).map((text, index) => <li key={index}>{blockText(serviceListItemKey(id, index), text, legacyItemOffsets?.[index])}</li>)}
    </List>;
    const Tag = type === "h2" || type === "h3" ? type : "p";
    return <Tag key={id} className={blockStyles.block} {...appearance}>{blockText(id, value, Number(original?.[2] ?? 0))}</Tag>;
  }
  return <>{content.map(renderBlock)}<FaqSchema blocks={content} /></>;
}
