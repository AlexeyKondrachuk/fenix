import { pageMetadata } from "../../../lib/site-seo";
import Link from "next/link";
import Breadcrumbs from "../../../components/Breadcrumbs";
import ActionLink from "../../../components/ActionLink";
import TrainingIcon from "../../../components/icons/TrainingIcon";
import TrainingCard from "../../../components/trainings/TrainingCard";
import TrainingContact from "../../../components/trainings/TrainingContact";
import TrainingHeroGallery from "../../../components/trainings/TrainingHeroGallery";
import { getTrainingGallery } from "../../../lib/training-gallery";
import { getTrainings } from "../../../lib/trainings";
import { upcomingTrainings } from "../../../lib/trainings-data";
import styles from "../../../components/trainings/trainings.module.scss";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata(
  "/psihologicheskie-treningi",
  "Психологические тренинги",
  "Расписание психотерапевтических групп и тренингов центра «Феникс». Программы, даты, стоимость и условия участия.",
);
const benefits = [
  { icon: "people" as const, text: "Групповая психотерапия" },
  { icon: "lotus" as const, text: "Глубокая личностная работа" },
  { icon: "shield" as const, text: "Поддержка и безопасная среда" },
  { icon: "leaf" as const, text: "Осознанность, ресурсы и изменения" },
];
export default async function TrainingsPage() {
  const [allTrainings, photos] = await Promise.all([
    getTrainings(),
    getTrainingGallery(),
  ]);
  const trainings = upcomingTrainings(allTrainings);
  const years = [
    ...new Set(
      trainings.flatMap((t) =>
        t.dates.flatMap((d) => [d.start.slice(0, 4), d.end.slice(0, 4)]),
      ),
    ),
  ].sort();
  const period = years.length
    ? years[0] === years[years.length - 1]
      ? ` на ${years[0]} год`
      : ` на ${years[0]}–${years[years.length - 1]} гг.`
    : "";
  return (
    <main className={styles.main}>
      <Breadcrumbs
        items={[
          { label: "Главная", href: "/" },
          { label: "Психологические тренинги" },
        ]}
      />
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>В пространстве «Феникса»</span>
          <h1>
            Психологические
            <br />
            тренинги
          </h1>
          <p>
            Профессиональная групповая психотерапия в атмосфере поддержки — это
            пространство, где ваш опыт становится силой, а безопасность —
            фундаментом, на котором вы растёте и делаете свои открытия.
          </p>
          <ActionLink href="#schedule">
            Посмотреть расписание <span aria-hidden="true">→</span>
          </ActionLink>
        </div>
        <TrainingHeroGallery photos={photos} />
      </section>
      <ul className={styles.benefits}>
        {benefits.map((b) => (
          <li key={b.icon}>
            <TrainingIcon name={b.icon} />
            <span>{b.text}</span>
          </li>
        ))}
      </ul>
      <section
        id="schedule"
        className={styles.schedule}
        aria-labelledby="schedule-title"
      >
        <h2 id="schedule-title" className={styles.sectionTitle}>
          Расписание психотерапевтических групп{period}
        </h2>
        {trainings.length ? (
          <div className={styles.grid}>
            {trainings.map((t) => (
              <TrainingCard key={t.id} training={t} />
            ))}
          </div>
        ) : (
          <p className={styles.empty}>
            Расписание готовится. Свяжитесь с центром, чтобы узнать о ближайших
            группах.
          </p>
        )}
      </section>
      <aside className={styles.notice}>
        <TrainingIcon name="info" />
        <p>
          <strong>Важно знать:</strong> для участия в некоторых группах
          требуется определённый опыт: прохождение интенсива или работа в
          психотерапии и дыхательных техниках. Перед записью рекомендуем
          уточнить детали у специалистов.
        </p>
      </aside>
      <TrainingContact />
      <section
        className={styles.privateTraining}
        aria-labelledby="private-training-title"
      >
        <div>
          <h2 id="private-training-title">Приглашаем к сотрудничеству</h2>
          <p>
            Мы открыты к профессиональному сотрудничеству с психологами,
            психотерапевтами, психологическими центрами и организаторами
            мероприятий.
          </p>
          <p>
            Будем рады обсудить проведение наших тренингов и
            психотерапевтических групп в вашем городе, а также возможности
            реализации совместных проектов.
          </p>
        </div>
        <div className={styles.privateTrainingAction}>
          <p>
            Расскажите о вашем предложении. Обсудим возможности совместной
            работы.
          </p>
          <Link
            className={styles.privateTrainingLink}
            href="/contacts#specialists-title"
          >
            Обсудить сотрудничество
          </Link>
        </div>
      </section>
    </main>
  );
}
