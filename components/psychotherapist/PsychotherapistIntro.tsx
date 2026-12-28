import { getContacts, getSpecialistChannels } from "../../lib/site";
import { specialists } from "../../lib/hero";
import SpecialistPhoto from "../SpecialistPhoto";
import ActionLink from "../ActionLink";
import ProfileIcon, { type ProfileIconName } from "../icons/ProfileIcon";
import SocialIcon from "../icons/SocialIcon";
import PhoneIcon from "../icons/PhoneIcon";
import styles from "./PsychotherapistIntro.module.scss";

const qualifications: { icon: ProfileIconName; text: string }[] = [
  { icon: "degree", text: "Кандидат медицинских наук" },
  { icon: "medicine", text: "Врач психиатр-психотерапевт, нарколог" },
  { icon: "psychology", text: "Клинический психолог" },
  { icon: "methods", text: "EMDR, ImTT, FLASH — терапевт, IFS практик (level 2)" },
];
const values: { icon: ProfileIconName; text: string }[] = [
  { icon: "shield", text: "Профессиональный подход" },
  { icon: "heart", text: "Безопасное пространство" },
  { icon: "sprout", text: "Забота о вашем благополучии" },
];

export default async function PsychotherapistIntro() {
  const contacts = await getContacts();
  const channels = getSpecialistChannels(contacts, "adult");
  return <><section className={styles.intro} aria-labelledby="therapist-title">
    <aside className={styles.card} aria-label="О специалисте">
      <div className={styles.portrait}><SpecialistPhoto role="adult" alt={specialists.adult.fullName} /></div>
      <div className={styles.cardBody}>
      <h1 id="therapist-title"><span>Врач-психотерапевт</span> {specialists.adult.fullName}</h1><span className={styles.divider} aria-hidden="true" />
      <ul className={styles.qualifications}>{qualifications.map(item => <li key={item.icon}><ProfileIcon name={item.icon} /><span>{item.text}</span></li>)}</ul>
      <div className={styles.contacts}>
        <div className={styles.direct}>
          {contacts.adultPhone && <a className={styles.phone} href={`tel:${contacts.adultPhone.replace(/[^+\d]/g, "")}`}><PhoneIcon badge /><span>{contacts.adultPhone}</span></a>}
          {channels.length > 0 && <div className={styles.socials}>
            {channels.map(({ key, label, href, shared }) => <a key={key} href={href}
              aria-label={shared ? `${label} — контакт центра` : label}><SocialIcon name={key} /></a>)}
          </div>}
          <a href={`mailto:${contacts.adultEmail}`}><SocialIcon name="email" />{contacts.adultEmail}</a>
        </div>
      </div>
      </div>
    </aside>
    <div className={styles.copy}>
      <p className={styles.greeting}>Здравствуйте!</p>
      <p>Меня зовут Волков Виталий Владимирович. Я врач-психотерапевт, психиатр-нарколог, клинический психолог, кандидат медицинских наук. С 2003 года я помогаю людям справляться с эмоциональными трудностями, преодолевать жизненные кризисы, восстанавливать внутреннее равновесие и улучшать качество жизни. Мне важно видеть, как человек, постепенно понимая себя, вновь обретает внутреннюю опору — именно это вдохновляет меня в профессии.</p>
      <div className={styles.actions}><ActionLink href="#qualifications"><ProfileIcon name="certificate" />Мои дипломы и сертификаты</ActionLink><ActionLink href="/contacts"><PhoneIcon outlined />Записаться на консультацию</ActionLink></div>
      <ul className={styles.values}>{values.map(item => <li key={item.icon}><ProfileIcon name={item.icon} /><span>{item.text}</span></li>)}</ul>
      <section className={styles.approach} aria-labelledby="therapist-approach">
        <h2 id="therapist-approach">Мой подход к работе психотерапевта</h2>
        <p>Как врач-психотерапевт и клинический психолог, я придерживаюсь целостного подхода к пониманию человека, его психологического состояния, особенностей нервной системы, телесных реакций и жизненного опыта. Спектр используемых мной методов достаточно широк: от структурированной когнитивно-поведенческой терапии (КПТ) и EMDR до телесно-ориентированной и трансперсональной психотерапии. Выбор методов определяется индивидуальными особенностями человека, характером его трудностей, клиническими показаниями.</p>
        <p>Основу моей профессиональной практики составляет немедикаментозная психотерапия, направленная на восстановление психологического благополучия, развитие эмоциональной и телесной саморегуляции, повышение адаптационных возможностей организма и улучшение качества жизни.</p>
        <p>Как психотерапевт, я работаю с широким спектром психологических проблем, эмоциональных нарушений, психических и психосоматических расстройств. Помогаю человеку лучше понимать особенности функционирования своей нервной системы, снижать хроническое психоэмоциональное и телесное напряжение, развивать внутреннюю устойчивость и восстанавливать способность к саморегуляции.</p>
        <p>В своей профессиональной деятельности я объединяю знания медицины, клинической психологии, нейронаук, нейробиологии и физиологии с современными методами психотерапии, включая телесно-ориентированные подходы. Такая интеграция позволяет рассматривать психологические трудности не изолированно, а в контексте целостного функционирования человека.</p>
        <p>Я не стремлюсь патологизировать переживания, эмоциональные реакции и индивидуальные особенности людей, обращающихся ко мне за помощью. Диагностика имеет важное клиническое значение, однако главная задача психотерапии заключается не в постановке диагноза как такового, а в понимании человека, облегчении его страданий, восстановлении психологического благополучия и повышении качества жизни.</p>
      </section>
    </div>
  </section>
  <div className={`${styles.profileText} ${styles.profileCards}`}>
    <section aria-labelledby="therapist-mind-body">
      <h2 id="therapist-mind-body">Взаимосвязь психики, нервной системы и тела</h2>
      <p>Особое внимание в своей работе я уделяю взаимосвязи психических и физиологических процессов. Наши эмоции, мысли, телесные ощущения, поведение и жизненный опыт тесно связаны между собой и оказывают взаимное влияние друг на друга.</p>
      <p>Сочетание медицинского образования и профессиональной психологической подготовки позволяет мне комплексно рассматривать состояние человека, учитывая взаимодействие биологических, психологических и социальных факторов.</p>
    </section>
    <section aria-labelledby="therapist-understanding">
      <h2 id="therapist-understanding">Понимание причин и механизмов психологических трудностей</h2>
      <p>В процессе психотерапии я уделяю значительное внимание исследованию и осознанию причин и механизмов, которые привели к болезненному состоянию, эмоциональным нарушениям или формированию неэффективных моделей поведения.</p>
      <p>Важно понимать не только то, как возникла проблема, но и то, какие психологические, физиологические и поведенческие механизмы продолжают поддерживать её в настоящем.</p>
      <p>Психотерапевтическая работа может включать исследование жизненного опыта, особенностей мышления, эмоционального реагирования, телесных реакций, внутренних конфликтов и привычных способов взаимодействия с окружающим миром.</p>
      <p>Для меня психотерапия — это не только работа с симптомами, но и процесс более глубокого понимания человеком самого себя. Такое понимание может стать основой для развития эмоциональной устойчивости, формирования более адаптивных способов реагирования и устойчивых изменений в жизни.</p>
      <p>Моя задача как психотерапевта заключается в создании профессиональных и психологически безопасных условий, в которых человек может исследовать собственный опыт, лучше понимать свои потребности, развивать внутренние ресурсы и постепенно повышать качество своей жизни.</p>
    </section>
  </div></>;
}
