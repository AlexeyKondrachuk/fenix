import type { Metadata } from "next";
import { pageMetadata } from "../../../lib/site-seo";
import Breadcrumbs from "../../../components/Breadcrumbs";
import SpecialistPhoto from "../../../components/SpecialistPhoto";
import ProfileIcon from "../../../components/icons/ProfileIcon";
import PhoneIcon from "../../../components/icons/PhoneIcon";
import SocialIcon from "../../../components/icons/SocialIcon";
import ActionLink from "../../../components/ActionLink";
import EducationSection from "../../../components/psychotherapist/EducationSection";
import PricesSection from "../../../components/psychotherapist/PricesSection";
import Reviews from "../../../components/reviews/Reviews";
import { getContacts, getSpecialistChannels } from "../../../lib/site";
import CertificatesSection from "../../../components/psychotherapist/CertificatesSection";
import SpecialistServices from "../uslugi/SpecialistServices";
import layout from "../psyhoterapevt/page.module.scss";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";
const pageTitle = "Детский нейропсихолог и психолог в Тольятти — Волкова Алла";
export const metadata: Metadata = {
  ...pageMetadata(
    "/detskiy-psiholog",
    pageTitle,
    "Волкова Алла Владимировна — детский нейропсихолог и психолог. Нейрокоррекция детей 2–8 лет, работа со страхами и психотравмами. Консультации родителей.",
  ),
  title: { absolute: pageTitle },
};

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
          <h1 id="child-title"><span>Детский нейропсихолог и психолог</span> {fullName}</h1><span className={styles.divider} aria-hidden="true" />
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
        <p>Меня зовут Волкова Алла Владимировна. Я клинический психолог, детский нейропсихолог, эрготерапевт, специалист в области детского развития и сенсомоторной интеграции.</p>
        <p>С 2012 года работаю в центре «ФЕНИКС» в Тольятти, помогая детям преодолевать трудности развития, осваивать новые навыки и расширять возможности взаимодействия с окружающим миром, а родителям — лучше понимать особенности и потребности своего ребёнка.</p>
        <p>Имею высшее психологическое образование, профессиональную переподготовку по клинической психологии, детской нейропсихологии, детской и семейной психологии, сенсорной интеграции. Систематически повышаю квалификацию у отечественных и зарубежных специалистов в области нейропсихологии, психотерапии, нейрофизиологии и сенсорной интеграции. Мне важно видеть, как ребёнок, постепенно осваивая новые навыки, начинает чувствовать себя увереннее в собственном теле и в окружающем мире — именно эти маленькие шаги и открытия вдохновляют меня в работе.</p>
        <div className={styles.actions}><ActionLink href="#child-education"><ProfileIcon name="certificate" />Профессиональная подготовка</ActionLink><ActionLink href={`tel:${phone.replace(/[^+\d]/g, "")}`}><PhoneIcon outlined />Записаться на консультацию</ActionLink></div>
        <section className={styles.approach} aria-labelledby="child-approach">
          <h2 id="child-approach">Мой подход к работе детского нейропсихолога и психолога</h2>
          <p>В своей профессиональной деятельности я придерживаюсь целостного подхода к развитию ребёнка, объединяя знания детской нейропсихологии, нейрофизиологии, эрготерапии и сенсомоторной интеграции.</p>
          <figure className={styles.profileQuote}>
            <span aria-hidden="true">“</span>
            <blockquote>Понять ребёнка — значит увидеть взаимосвязь его психики, нервной системы, тела и индивидуального опыта развития.</blockquote>
            <figcaption>Авторская мысль специалиста</figcaption>
          </figure>
          <p>Как детский нейропсихолог, я рассматриваю особенности внимания, памяти, мышления, речи, поведения и эмоциональной регуляции в тесной взаимосвязи с развитием нервной системы, двигательной активностью, телесным опытом и особенностями восприятия окружающего мира.</p>
          <p>Для меня важно не просто работать с отдельными проявлениями трудностей, но и понимать механизмы, лежащие в их основе, индивидуальные особенности развития ребёнка, его возможности и потребности.</p>
          <p>В своей практике я провожу индивидуальную коррекционно-развивающую работу с детьми с расстройствами аутистического спектра (РАС), синдромом дефицита внимания и гиперактивности (СДВГ), задержкой психического и психоречевого развития (ЗПР, ЗПРР), нарушениями интеллектуального и речевого развития, алалией и другими особенностями развития.</p>
        </section>
      </div>
    </section>
    <div className={`${styles.profileText} ${styles.profileCards}`}>
      <section aria-labelledby="child-development">
        <h2 id="child-development">Взаимосвязь тела, нервной системы и психического развития ребёнка</h2>
        <p>Особое место в моей профессиональной деятельности занимает работа с телом ребёнка.</p>
        <p>Детское развитие представляет собой сложный процесс, в котором двигательная активность, сенсорное восприятие, эмоциональные реакции, познавательные функции и социальное взаимодействие тесно связаны между собой.</p>
        <p>Через движение и отработку рефлексов, прикосновение, игру и взаимодействие с окружающим пространством ребёнок получает опыт, необходимый для формирования представлений о собственном теле и окружающем мире.</p>
        <p>В своей работе я уделяю внимание развитию телесной осознанности, координации движений, восприятия собственного тела, сенсорной и эмоциональной регуляции, пространственной ориентировки и двигательного планирования.</p>
      </section>
      <section aria-labelledby="child-family">
        <h2 id="child-family">Работа с ребёнком и его родителями</h2>
        <p>Как семейный и детский психолог, я уделяю большое внимание взаимодействию ребёнка с родителями. Индивидуальные коррекционно-развивающие занятия я провожу совместно с ребёнком и мамой.</p>
        <p>Участие родителей помогает им лучше понимать особенности развития своего ребёнка, причины его эмоциональных и поведенческих реакций, замечать возникающие трудности и поддерживать освоение новых навыков в повседневной жизни.</p>
        <p>Я также консультирую родителей по вопросам возрастной психологии, детско-родительских отношений, эмоционального и поведенческого развития детей.</p>
      </section>
      <section aria-labelledby="child-philosophy">
        <h2 id="child-philosophy">Моя профессиональная философия</h2>
        <p>Для меня каждый ребёнок — это прежде всего развивающаяся личность со своим индивидуальным темпом, особенностями восприятия, потребностями и возможностями.</p>
        <p>Я стремлюсь создавать психологически безопасное и комфортное пространство, в котором ребёнок может исследовать окружающий мир, приобретать новый телесный и эмоциональный опыт, развивать самостоятельность и раскрывать свой потенциал.</p>
        <p>Главная задача моей работы заключается не только в преодолении имеющихся трудностей, но и в создании условий для гармоничного развития ребёнка, расширения его адаптационных возможностей и повышения качества жизни всей семьи.</p>
      </section>
      <section aria-labelledby="child-consultations">
        <h2 id="child-consultations">Очный приём и онлайн-консультации</h2>
        <p>Как детский психолог и нейропсихолог, я веду очный приём в центре «ФЕНИКС» в Тольятти.</p>
        <p>Нейропсихологическую коррекцию и индивидуальную психокоррекционную работу с детьми провожу в очном формате.</p>
        <p>Для родителей, проживающих в других городах или не имеющих возможности посетить центр лично, провожу онлайн-консультации по вопросам детско-родительских отношений, воспитания, возрастной психологии и понимания эмоциональных и поведенческих особенностей ребёнка.</p>
        <p>Моя задача заключается не в том, чтобы предложить универсальную модель воспитания, а в том, чтобы помочь родителям лучше понимать своего ребёнка, учитывать его индивидуальность и выстраивать отношения, способствующие его психологическому благополучию и развитию.</p>
      </section>
    </div>
    <SpecialistServices specialist="child" />
    <EducationSection specialist="child" />
    <CertificatesSection specialist="child" />
    <PricesSection specialist="child" />
    <Reviews specialist="child" requestedPage={reviewPage} />
  </main>;
}
