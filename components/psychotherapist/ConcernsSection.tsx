import { getConcerns } from "../../lib/concerns";
import ConcernsCarousel from "./ConcernsCarousel";
import ConcernTabs from "./ConcernTabs";
import styles from "./ConcernsSection.module.scss";

export default async function ConcernsSection() {
  const content = await getConcerns();
  return <section id="concerns" className={styles.section} aria-labelledby="concerns-title">
    <h2 id="concerns-title" className={styles.heading}>{content.title}</h2>
    <p className={styles.lead}>{content.lead} <em>{content.emphasis}</em></p>
    <p className={styles.description}>{content.description}</p>
    <h3 id="concerns-subtitle" className={styles.subtitle}>{content.subtitle}</h3>
    <ConcernsCarousel cards={content.cards} />
    <p className={styles.transition}>
      Выше описаны повторяющиеся жизненные сценарии и привычные способы реагирования, которые перестали быть эффективными. Ниже — эмоциональные состояния, внутренние переживания и жизненные трудности, к которым могут приводить эти сценарии, а также изменения, к которым вы стремитесь.
    </p>
    <ConcernTabs />
  </section>;
}
