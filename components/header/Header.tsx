import MobileMenu from "./MobileMenu";
import Contacts from "./Contacts";
import ContactMenu from "./ContactMenu";
import Logo from "./Logo";
import Menu from "./Menu";
import StickyMenu from "./StickyMenu";
import MeetingFormats from "./MeetingFormats";
import MobileTopMenu from "./MobileTopMenu";
import SectionSearch from "./SectionSearch";
import ServicesNavigation from "./ServicesNavigation";
import { getContacts } from "../../lib/site";
import styles from "./Header.module.scss";

export default async function Header() {
  const contacts = await getContacts();
  return <>
    <header className={styles.header}>
      <div className={styles.inner}>
        <p className={styles.tagline}><span>Мы создаём пространство для ваших изменений</span></p>
        <div className={styles.identity}>
          <Logo />
          <MeetingFormats />
          <MobileTopMenu search={<SectionSearch mobile />} services={<ServicesNavigation />} />
          <Contacts contacts={contacts} />
        </div>
      </div>
    </header>
    <div className={styles.mobileBrand}>
      <Logo mobile />
      <ContactMenu contacts={contacts} mobile />
    </div>
    <StickyMenu><Menu services={<ServicesNavigation />} /></StickyMenu>
    <MobileMenu />
  </>;
}
