import { getSpecialistFaq, type FaqSpecialist } from "../lib/specialist-faq";
import Faq, { FaqSchema } from "./Faq";
import styles from "./Faq.module.scss";

export default async function SpecialistFaq({ specialist }: { specialist: FaqSpecialist }) {
  const blocks = await getSpecialistFaq(specialist);
  if (!blocks.length) return null;
  return <div className={styles.specialist}>
    {blocks.map(block => <Faq key={block.id} block={block} child={specialist === "child"} />)}
    <FaqSchema blocks={blocks} />
  </div>;
}
