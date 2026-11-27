import { getSpecialistChannels, type getContacts } from "../../lib/site";
import ContactIcon from "../icons/ContactIcon";
import MenuIcon from "../icons/MenuIcon";
import PhoneIcon from "../icons/PhoneIcon";
import SocialIcon from "../icons/SocialIcon";
import Dropdown from "./Dropdown";
import styles from "./ContactMenu.module.scss";

type Contacts = Awaited<ReturnType<typeof getContacts>>;

export default function ContactMenu({ contacts, mobile = false }: { contacts: Contacts; mobile?: boolean }) {
  const specialists = [
    { label: "Психотерапевт", icon: "therapist", key: "adult", phone: contacts.adultPhone, email: contacts.adultEmail },
    { label: "Детский психолог", icon: "child", key: "child", phone: contacts.childPhone, email: contacts.childEmail },
  ] as const;

  return <Dropdown className={mobile ? styles.contactMenu : `${styles.contactMenu} ${styles.desktopTrigger}`} label="Связаться с нами" trigger={<>
    <ContactIcon /><span>Связаться с нами</span>
  </>}>
    <div className={styles.panel}>
      {specialists.map(({ label, icon, key, phone, email }) => <section key={key} className={styles.specialist} data-specialist={icon}>
        <h2><MenuIcon name={icon} />{label}</h2>
        {phone
          ? <a className={styles.phone} href={`tel:${phone.replace(/[^+\d]/g, "")}`}><PhoneIcon outlined width={18} height={18} />{phone}</a>
          : <p>Телефон уточняется</p>}
        {email && <a className={styles.email} href={`mailto:${email}`}><SocialIcon name="email" />{email}</a>}
        <div className={styles.networks}>
          {getSpecialistChannels(contacts, key).map(({ key: network, label: networkLabel, href, shared }) =>
            <a key={network} href={href} target="_blank" rel="noopener noreferrer"
              aria-label={`${networkLabel} — ${shared ? "контакт центра" : label}`}>
              <SocialIcon name={network} />{networkLabel}
            </a>)}
        </div>
      </section>)}
    </div>
  </Dropdown>;
}
