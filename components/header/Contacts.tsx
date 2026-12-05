import ContactMenu from "./ContactMenu";
import type { getContacts } from "../../lib/site";
import ReadingMode from "./ReadingMode";
import SectionSearch from "./SectionSearch";
import styles from "./Header.module.scss";

export default function Contacts({ contacts }: { contacts: Awaited<ReturnType<typeof getContacts>> }) {
  return <div className={`${styles.contacts} ${styles.fullContacts}`}>
    <div className={styles.actions}>
      <ContactMenu contacts={contacts} />
      <SectionSearch />
      <ReadingMode />
    </div>
  </div>;
}
