import { getPublishedServices, serviceHref } from "../../../lib/services";
import ServiceCards from "./ServiceCards";
import styles from "./services.module.scss";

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
        href: "/treningi",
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
  if (!services.length) return null;

  return <section className={styles.group} aria-labelledby="specialist-services">
    <h2 id="specialist-services">Услуги специалиста</h2>
    <ServiceCards services={services} category={specialist} />
  </section>;
}
