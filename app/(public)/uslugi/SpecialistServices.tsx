import Link from "next/link";
import { getPublishedServices, serviceHref } from "../../../lib/services";
import ServiceCards from "./ServiceCards";
import styles from "./services.module.scss";

const childFormats = [
  { title: "Нейропсихологическая диагностика", anchor: "child-neuro-title" },
  { title: "Нейропсихологическая коррекция", anchor: "child-program-title" },
  { title: "Онлайн-консультация детского психолога и нейропсихолога" },
  { title: "Семейная консультация: родитель и ребёнок" },
];

export default async function SpecialistServices({ specialist }: { specialist: "adult" | "child" }) {
  const published = await getPublishedServices();
  const services = published.filter(service => service.specialist === specialist && !service.catalogGroup);
  if (specialist === "adult") {
    const online = published.find(service => service.slug === "psihoterapevt-onlayn");
    const formats = [
      {
        id: "service-adult-individual",
        title: "Индивидуальная психотерапия",
        href: "/sections/individual-therapy",
        summary: "Индивидуальная работа со специалистом. Очные встречи в Тольятти, работа с личными запросами и психологическими трудностями.",
      },
      {
        id: "service-adult-group",
        title: "Групповая психотерапия",
        href: "/psihologicheskie-treningi",
        summary: "Работа с личным запросом в группе. Программы, направления и расписание ближайших встреч.",
      },
      {
        id: "service-adult-online",
        title: "Психотерапевт онлайн",
        href: "/contacts#specialists-title",
        summary: "Индивидуальные консультации по видеосвязи. Профессиональная психотерапевтическая помощь независимо от вашего местонахождения.",
      },
    ].map(format => {
      const service = format.id === "service-adult-online" ? online : services.find(item => item.id === format.id);
      const href = service && serviceHref(service);
      return { ...format, kind: "page", slug: null, href: href && href !== "/psyhoterapevt" ? href : format.href };
    });
    return <section className={styles.therapyServices} aria-labelledby="specialist-services">
      <h2 id="specialist-services">Услуги специалиста</h2>
      <ServiceCards services={formats} category={specialist} />
    </section>;
  }
  return <section className={styles.childServices} aria-labelledby="specialist-services">
    <h2 id="specialist-services">Услуги специалиста</h2>
    <ul>
      {childFormats.map(({ title, anchor }) => {
        const service = published.find(item => item.title === title);
        const href = service && serviceHref(service);
        const destination = href && !href.startsWith("/detskiy-psiholog") ? href : "#child-booking-title";
        return <li key={title} id={anchor}>
          <Link href={destination}>
            <h3>{title}</h3>
            <span aria-hidden="true">↗</span>
          </Link>
        </li>;
      })}
    </ul>
  </section>;
}
