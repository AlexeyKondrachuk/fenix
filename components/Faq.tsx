import type { ServiceBlock } from "../lib/service-content";
import styles from "./Faq.module.scss";

export function FaqSchema({ blocks }: { blocks: ServiceBlock[] }) {
  const mainEntity = blocks.flatMap(block => block.type === "faq" ? block.questions ?? [] : [])
    .map(({ question, answer }) => ({
      "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
    }));
  if (!mainEntity.length) return null;
  const data = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export default function Faq({ block, child = false }: { block: ServiceBlock; child?: boolean }) {
  if (!block.questions?.length) return null;
  const id = `faq-${block.id}`;
  return <section className={styles.faq} data-child={child} aria-labelledby={id}>
    <h2 id={id}>{block.value}</h2>
    <div className={styles.panel}>
      {block.questions.map(({ question, answer }, index) => <details key={index} name={id} open={index === 0}>
        <summary>{question}<span aria-hidden="true" /></summary>
        <div className={styles.answer}>{answer}</div>
      </details>)}
    </div>
  </section>;
}
