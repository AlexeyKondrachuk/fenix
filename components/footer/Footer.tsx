import Link from "next/link";
import { getContacts, getSpecialistChannels } from "../../lib/site";
import styles from "./Footer.module.scss";
import MenuIcon from "../icons/MenuIcon";
import PhoneIcon from "../icons/PhoneIcon";
import SocialIcon from "../icons/SocialIcon";

function SocialLinks({ channels }: { channels: ReturnType<typeof getSpecialistChannels> }) {
  return <div className={styles.socials}>
    {channels.map(({ key, href, label }) => (
      <a key={key} href={href} aria-label={key === "vk" ? "ВКонтакте" : label}><SocialIcon name={key} /></a>
    ))}
  </div>;
}

export default async function Footer() {
  const contacts = await getContacts();
  const specialists = [
    { key: "adult", name: "Волков Виталий Владимирович", role: "Врач-психотерапевт, директор", phone: contacts.adultPhone, email: contacts.adultEmail, href: "/sections/individual-therapy" },
    { key: "child", name: "Волкова Алла Владимировна", role: "Детский нейропсихолог", phone: contacts.childPhone, email: contacts.childEmail, href: "/detskiy-psiholog" },
  ] as const;
  return <footer className={styles.footer}>
    <div className={styles.columns}>
      <nav aria-labelledby="footer-navigation"><h2 id="footer-navigation">Навигация</h2><ul>
        <li><Link href="/psyhoterapevt"><MenuIcon name="therapist" />Психотерапевт</Link></li>
        <li><Link href="/detskiy-psiholog"><MenuIcon name="child" />Детский психолог</Link></li>
        <li><Link href="/psihologicheskie-treningi"><MenuIcon name="training" />Тренинги</Link></li>
        <li><Link href="/meditacii-online"><MenuIcon name="meditation" />Медитации</Link></li>
        <li><Link href="/psihologicheskie-testy"><MenuIcon name="tests" />Тесты</Link></li>
        <li><Link href="/articles"><MenuIcon name="articles" />Статьи</Link></li>
      </ul></nav>
      <nav aria-labelledby="footer-information"><h2 id="footer-information">Полезная информация</h2><ul>
        <li><Link href="/medicinskiy-centr-feniks">О центре</Link></li>
        <li><Link href="/contacts">Контакты</Link></li>
        <li><Link href="/privacy-policy">Политика конфиденциальности</Link></li>
        <li><Link href="/personal-data-policy">Политика обработки персональных данных</Link></li>
      </ul></nav>
      <section className={styles.specialists} aria-labelledby="footer-specialists"><h2 id="footer-specialists">Наши специалисты</h2>
        {specialists.map(person => <div className={styles.person} key={person.href}>
          <h3><Link href={person.href}>{person.name}</Link></h3><p>{person.role}</p>
          <div className={styles.contactRow}>{person.phone ? <a className={styles.phone} href={`tel:${person.phone.replace(/[^+\d]/g, "")}`}><span className={styles.phoneIcon}><PhoneIcon /></span>{person.phone}</a> : <span>Телефон уточняется</span>}<SocialLinks channels={getSpecialistChannels(contacts, person.key)} /></div>
          <a className={styles.email} href={`mailto:${person.email}`}>
            <SocialIcon name="email" />
            <span>{person.email}</span>
          </a>
        </div>)}
      </section>
    </div>
    <div className={styles.legal}><span>2012-{new Date().getFullYear()} ООО «Медицинский центр „Феникс“»</span><span>Медицинская лицензия ЛО-63-01-002460</span><span>ИНН: 6324025856</span><span>ОГРН: 1126324001033</span></div>
  </footer>;
}
