import { pageMetadata } from "../../../lib/site-seo";
import Breadcrumbs from "../../../components/Breadcrumbs";
import SpecialistPhoto from "../../../components/SpecialistPhoto";
import ProfileIcon from "../../../components/icons/ProfileIcon";
import PhoneIcon from "../../../components/icons/PhoneIcon";
import SocialIcon from "../../../components/icons/SocialIcon";
import ActionLink from "../../../components/ActionLink";
import EducationSection from "../../../components/psychotherapist/EducationSection";
import Reviews from "../../../components/reviews/Reviews";
import { getContacts, getSpecialistChannels } from "../../../lib/site";
import CertificatesSection from "../../../components/psychotherapist/CertificatesSection";
import SpecialistServices from "../uslugi/SpecialistServices";
import layout from "../psyhoterapevt/page.module.scss";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata(
  "/detskiy-psiholog",
  "Детский психолог Волкова Алла Владимировна",
  "Детский клинический психолог, нейропсихолог Алла Владимировна Волкова. Сенсомоторная интеграция и нейрокоррекция для детей от 3 до 7 лет в центре «Феникс».",
);

const fullName = "Волкова Алла Владимировна";
const qualifications = [
  { icon: "psychology", text: "Клинический психолог" },
  { icon: "degree", text: "Нейропсихолог" },
  { icon: "sprout", text: "Эрготерапевт" },
] as const;

export default async function ChildPsychologistPage({ searchParams }: { searchParams: Promise<{ reviewPage?: string | string[] }> }) {
  const { reviewPage } = await searchParams;
  const contacts = await getContacts();
  const phone = contacts.childPhone || "+7 (927) 891-16-66";
  const channels = getSpecialistChannels(contacts, "child");

  return <main className={layout.main}>
    <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Детский психолог" }]} />
    <section className={styles.intro} aria-labelledby="child-title">
      <aside className={styles.card} aria-label="О специалисте">
        <div className={styles.portrait}><SpecialistPhoto role="child" alt={fullName} /></div>
        <div className={styles.cardBody}>
          <h1 id="child-title"><span>Детский психолог</span> {fullName}</h1><span className={styles.divider} aria-hidden="true" />
          <ul className={styles.qualifications}>{qualifications.map(item => <li key={item.icon}><ProfileIcon name={item.icon} /><span>{item.text}</span></li>)}</ul>
          <div className={styles.contacts} id="child-booking-title">
            <div className={styles.direct}>
              <a className={styles.phone} href={`tel:${phone.replace(/[^+\d]/g, "")}`}><PhoneIcon badge /><span>{phone}</span></a>
              {channels.length > 0 && <div className={styles.socials}>
                {channels.map(({ key, label, href, shared }) => <a key={key} href={href}
                  aria-label={shared ? `${label} — контакт центра` : label}><SocialIcon name={key} /></a>)}
              </div>}
              <a href={`mailto:${contacts.childEmail}`}><SocialIcon name="email" />{contacts.childEmail}</a>
            </div>
          </div>
        </div>
      </aside>
      <div className={styles.copy}>
        <p className={styles.greeting}>Здравствуйте!</p>
        <p>Я детский психолог, специалист по сенсомоторной интеграции и нейрокоррекции.</p>
        <p>Я провожу индивидуальную коррекционную работу с детьми с особенностями развития (РАС, СДВГ, ЗПР, ЗПРР) в возрасте от 3 до 7 лет. Занятия проводятся совместно с мамой и ребенком.</p>
        <p>Консультирую по вопросам возрастной психологии и детско-родительских отношений, а также помогаю разобраться в связи тела и психики. Создаю комфортное пространство, где каждый ребенок может простроить целостную систему тела и раскрыть свой потенциал.</p>
        <p>Не работаю по запросам с трудностями обучения в школе и детьми старше 7 лет.</p>
        <div className={styles.actions}><ActionLink href="#child-education"><ProfileIcon name="certificate" />Профессиональная подготовка</ActionLink><ActionLink href={`tel:${phone.replace(/[^+\d]/g, "")}`}><PhoneIcon outlined />Записаться на консультацию</ActionLink></div>
      </div>
    </section>
    <SpecialistServices specialist="child" />
    <EducationSection specialist="child" />
    <CertificatesSection specialist="child" />
    <Reviews specialist="child" requestedPage={reviewPage} />
  </main>;
}
