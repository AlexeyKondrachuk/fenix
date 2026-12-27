import Link from "next/link";
import styles from "../site.module.scss";
import { specialists } from "../../lib/hero";
import { getServiceCatalog, serviceHref } from "../../lib/services";
import { getPageAnchors } from "../../lib/page-anchors";
import SpecialistPhoto from "../../components/SpecialistPhoto";
import ActionLink from "../../components/ActionLink";
import ProfileIcon from "../../components/icons/ProfileIcon";
import TrainingIcon from "../../components/icons/TrainingIcon";
import Reviews from "../../components/reviews/Reviews";
import { pageMetadata } from "../../lib/site-seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata(
  "/",
  "Психологическая помощь в Тольятти и онлайн",
  "Центр «Феникс». Индивидуальная и групповая психотерапия для взрослых, детская нейропсихология и семейные консультации.",
);

const homeFormatIds = new Set([
  "service-adult-individual",
  "service-adult-group",
  "service-child-neuropsychology",
  "fenix-formats-130",
]);

const therapySteps = [
  { title: "Первый контакт.", description: "Вы звоните или оставляете заявку на сайте. Без долгих допросов — просто договариваемся о первом визите в удобное время. Кратко расскажите о ситуации и цели, чтобы мы подобрали нужный формат." },
  { title: "Первая встреча (диагностическая).", description: "Знакомство. Вы рассказываете о ситуации, задаёте вопросы специалисту. Психолог слушает, уточняет и предлагает предварительный план работы." },
  { title: "Терапевтический процесс.", description: "Групповая психотерапия или регулярные встречи — обычно раз в неделю, для взрослых и для детей. В безопасной обстановке вы исследуете свою жизнь, чувства и убеждения и постепенно движетесь к изменениям." },
  { title: "Завершение.", description: "Когда цель достигнута, вы вместе со специалистом подводите итоги, закрепляете результат и завершаете терапию с чувством опоры и новыми навыками." },
];

const specialistCards = [
  {
    specialist: specialists.adult,
    qualifications: "Врач-психотерапевт, психиатр-нарколог, клинический психолог, кандидат медицинских наук",
    description: "Работает в полимодальном подходе. Индивидуальная и групповая психотерапия. Психологическая помощь онлайн по всему миру или очно в кабинете.",
  },
  {
    specialist: specialists.child,
    qualifications: "Клинический психолог, нейропсихолог, семейный психолог",
    description: "Специализируется на коррекции нарушений развития у детей. Основное направление работы — сенсомоторная интеграция и индивидуальные занятия с дошкольниками (2–7 лет), имеющими диагнозы РАС, СДВГ, ЗПР и ЗПРР.",
  },
];

export default async function Home({ searchParams }: { searchParams: Promise<{ reviewPage?: string | string[] }> }) {
  const [{ reviewPage }, anchors, catalog] = await Promise.all([searchParams, getPageAnchors("/"), getServiceCatalog()]);
  const formats = catalog.find(group => group.value === "formats");
  const homeFormats = formats?.services.filter(item => homeFormatIds.has(item.id)) ?? [];
  return <>
    <main className={`${styles.publicMain} ${styles.home}`}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.heroEyebrow}>Психологический центр<br />«Феникс»</p>
          <h1 className={styles.heroHeading}>
            <span>Добро пожаловать на официальный сайт психотерапевтического центра «Феникс»!</span>{" "}
            <span>Если вам нужна профессиональная психологическая помощь — очно в Тольятти, Самаре или онлайн из любого города или села — вы по адресу. Центр «Феникс» помогает людям с 2012 года: консультации психолога и психотерапевта для взрослых и детей, бережно и анонимно.</span>
          </h1>
          <ActionLink href="/contacts">Записаться на консультацию</ActionLink>
          <a className={styles.heroSpecialistsLink} href="#specialists">Выбрать специалиста <span aria-hidden="true">↓</span></a>
          <ul className={styles.heroFacts} role="list">
            <li><TrainingIcon name="calendar" />Работаем с 2012 года</li>
            <li><ProfileIcon name="lock" />Конфиденциально</li>
          </ul>
        </div>
        <div className={styles.heroPhotos}>
          {Object.entries(specialists).map(([role, specialist]) => <Link key={role} href={specialist.href} className={styles.heroPortrait}>
            <SpecialistPhoto role={role as "adult" | "child"} alt="" />
            <span><small>{specialist.audience}</small><strong>{specialist.displayName}</strong></span>
          </Link>)}
        </div>
      </header>
      <section className={styles.content} aria-labelledby="why-psychological-help">
        <h2 id="why-psychological-help">Почему помощь психолога важна</h2>
        <div className={styles.therapyChanges}>
          <p>Общество часто недооценивает психологические проблемы. А ведь стресс, психологические травмы, развод, конфликты способны привести не только к депрессии, но и к физическим заболеваниям. «Все болезни от нервов» — здесь это работает буквально.</p>
          <p>Многие годами живут с внутренним дискомфортом и не подозревают, что страдают все сферы жизни: карьера не идёт в гору, отношения рушатся, дети начинают болеть или плохо учиться.</p>
          <p>Психологическая помощь нужна не только в кризис. Это профилактика и инвестиция в будущее — своё и своих детей. Чем раньше обратиться к психологу, тем легче и быстрее решается проблема.</p>
        </div>
      </section>
      <section id="specialists" className={`${styles.content} ${styles.specialists}`} aria-labelledby="specialists-title">
        <h2 id="specialists-title">Специалисты центра</h2>
        <div className={styles.specialistCards}>
          {specialistCards.map(({ specialist: { fullName, href }, qualifications, description }) => (
            <article className={styles.specialistCard} key={href}>
              <h3>{fullName}</h3>
              <p>{qualifications}</p>
              <p className={styles.specialistDescription}>{description}</p>
              <div className={styles.specialistAction}>
                <ActionLink href={href}>О специалисте <span aria-hidden="true">→</span></ActionLink>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className={styles.content} aria-labelledby="therapy-changes">
        <h2 id="therapy-changes">Что меняется после работы с психологом</h2>
        <div className={styles.therapyChanges}>
          <ul>
            <li>вы лучше понимаете свои эмоции и управляете ими;</li>
            <li>уменьшаются или уходят болезненные телесные симптомы;</li>
            <li>снижается тревожность, страх и уровень стресса;</li>
            <li>налаживаются отношения с партнёром, родными и коллегами;</li>
            <li>растёт самооценка и уверенность в себе;</li>
            <li>возвращается радость жизни и внутренняя гармония.</li>
          </ul>
          <p>Психолог помогает не только решить текущие трудности, но и даёт ресурсы для будущих вызовов.</p>
        </div>
      </section>
      <section id="directions" className={`${styles.content} ${styles.helpSection}`} aria-labelledby="directions-title">
        <h2 id="directions-title">Кому мы помогаем</h2>
        <ul className={`${styles.cards} ${styles.helpCards}`} role="list">
          <li id="adults">
            <h3>Взрослым</h3>
            <p>Психотерапевтическая помощь при тревоге, панических атаках, переживании утраты, семейных конфликтах и трудностях на работе.</p>
            <Link href="/psyhoterapevt#concerns">Психотерапия для взрослых <span aria-hidden="true">→</span></Link>
          </li>
          <li id="children">
            <h3>Детям</h3>
            <p>Нейропсихологическая помощь при нарушениях развития. Сенсомоторная интеграция и индивидуальные занятия с детьми 2–7 лет.</p>
            <Link href="/detskiy-psiholog">Детская нейропсихология <span aria-hidden="true">→</span></Link>
          </li>
          <li id="parents">
            <h3>Родителям</h3>
            <p>Психологическая помощь в вопросах воспитания, взаимоотношений с ребёнком, понимания его потребностей и поддержки развития.</p>
            <Link href="/contacts">Консультации для родителей <span aria-hidden="true">→</span></Link>
          </li>
        </ul>
      </section>
      <section className={`${styles.content} ${styles.helpSection}`} aria-labelledby="concerns-title">
        <h2 id="concerns-title">С чем мы помогаем</h2>
        <div className={styles.therapyChanges}>
          <p>К нам приходят с тревогой и паническими атаками, после развода и горя, с конфликтами в семье и на работе, с ощущением «всё вроде нормально, но что-то не так». Работаем со взрослыми и детьми: детский психолог в «Фениксе» помогает при задержках в развитии, тревоге и при психологических травмах.</p>
          <p>Если не знаете, с чего начать, — это нормально. На консультации психолога мы поможем сформулировать запрос.</p>
        </div>
      </section>
      <section className={styles.content} aria-labelledby="center-benefits">
        <h2 id="center-benefits">Что вы получаете в «Фениксе»</h2>
        <div className={styles.centerBenefits}>
          <ul>
            <li><strong>Честность и прозрачность.</strong> Мы небольшой <strong>психологический центр</strong> — и именно поэтому уделяем каждому клиенту больше внимания и работаем глубоко и индивидуально.</li>
            <li><strong>Настоящую психотерапию.</strong> Не «просто поговорить» и не «тесты ради тестов», а работу с причинами психологических проблем.</li>
            <li><strong>Профессионализм.</strong> Регулярно повышаем квалификацию.</li>
            <li><strong>Анонимность.</strong> Терапия строго на анонимной основе.</li>
            <li><strong>Индивидуальную программу.</strong> Для каждого клиента — своя, даже в формате групповой терапии.</li>
            <li><strong>Гибкий формат.</strong> Очные встречи в Тольятти, консультации психолога <strong>онлайн</strong> или интенсивный курс — от разовой консультации до психотерапевтического интенсива.</li>
            <li><strong>Глубину.</strong> Если процесс тормозится, предлагаем телесно-ориентированную и трансперсональную психотерапию — она помогает двигаться быстрее и эффективнее.</li>
          </ul>
          <p><strong><Link href="/psihologicheskie-treningi/psihoterapevticheskiy-intensiv">Интенсив</Link>:</strong> 10 дней очной глубокой работы могут дать результат, сопоставимый с несколькими месяцами индивидуальной терапии.</p>
        </div>
      </section>
      {formats && homeFormats.length > 0 && <section id={anchors.has("formats") ? "formats" : undefined} className={styles.content} aria-labelledby="work-formats-title">
        <h2 id="work-formats-title">{formats.label}</h2>
        <ul className={styles.formats} role="list">
          {homeFormats.map(item => {
            const href = serviceHref(item);
            const description = item.summary;
            return <li key={item.id}>
              <h3>{href ? <Link href={href}>{item.title}<span aria-hidden="true">→</span></Link> : item.title}</h3>
              {description && <p>{description}</p>}
            </li>;
          })}
        </ul>
      </section>}
      <section className={styles.content} aria-labelledby="work-process-title">
        <h2 id="work-process-title">Как мы работаем: от первого звонка до результата</h2>
        <p>Мы ценим ваше время и комфорт, поэтому процесс максимально прозрачен и бережен.</p>
        <ol className={styles.processSteps} role="list">
          {therapySteps.map(({ title, description }, index) => (
            <li key={title}>
              <h3><span aria-hidden="true">{index + 1}</span>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className={`${styles.content} ${styles.helpSection}`} aria-labelledby="center-character-title">
        <h2 id="center-character-title">Наш характер</h2>
        <div className={styles.therapyChanges}>
          <p>«Феникс» — не про антураж. Мы небольшой центр без кофе при входе, с лучезарными улыбками и приторным сочувствием. Мы про честную, глубокую психотерапию — иногда неудобную и трудную, но ведущую к изменениям. Если вам нужен именно такой подход — мы готовы вас сопроводить.</p>
          <p>Если вам нужна поддержка — не откладывайте. У нас вы получите не просто профессиональную психологическую помощь, а бережное сопровождение на пути к гармоничной и полноценной жизни.</p>
        </div>
      </section>
      <Reviews className={styles.content} requestedPage={reviewPage} />
      <section id={anchors.has("booking") ? "booking" : undefined} className={styles.content}>
        <div className={styles.booking}>
          <div>
            <h2>Запись на первую встречу</h2>
            <p>Свяжитесь со специалистом, чтобы задать вопросы и выбрать время. Приём проходит очно в Тольятти. Индивидуальные консультации для взрослых доступны и онлайн.</p>
          </div>
          <ActionLink href="/contacts">Телефоны и мессенджеры</ActionLink>
        </div>
      </section>
    </main>
  </>;
}
