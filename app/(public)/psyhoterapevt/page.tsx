import type { Metadata } from "next";
import { pageMetadata } from "../../../lib/site-seo";
import Breadcrumbs from "../../../components/Breadcrumbs";
import PsychotherapistIntro from "../../../components/psychotherapist/PsychotherapistIntro";
import EducationSection from "../../../components/psychotherapist/EducationSection";
import AdvantagesSection from "../../../components/psychotherapist/AdvantagesSection";
import ConcernsSection from "../../../components/psychotherapist/ConcernsSection";
import MethodsSection from "../../../components/psychotherapist/MethodsSection";
import AboutTherapy from "../../../components/psychotherapist/AboutTherapy";
import PricesSection from "../../../components/psychotherapist/PricesSection";
import CertificatesSection from "../../../components/psychotherapist/CertificatesSection";
import Reviews from "../../../components/reviews/Reviews";
import SpecialistFaq from "../../../components/SpecialistFaq";
import SpecialistServices from "../uslugi/SpecialistServices";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";
const pageTitle = "Психотерапевт Волков Виталий Владимирович";
export const metadata: Metadata = {
  ...pageMetadata(
    "/psyhoterapevt",
    pageTitle,
    "Врач-психотерапевт Волков Виталий, кандидат медицинских наук. Профессиональная деятельность с 2003 года. Полимодальная немедикаментозная психотерапия.",
  ),
  title: { absolute: pageTitle },
};

export default async function PsychotherapistPage({ searchParams }: { searchParams: Promise<{ reviewPage?: string | string[] }> }) {
  const { reviewPage } = await searchParams;
  return <main className={styles.main}>
    <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Психотерапевт" }]} />
    <PsychotherapistIntro />
    <SpecialistServices specialist="adult" />
    <EducationSection />
    <CertificatesSection specialist="adult" />
    <AdvantagesSection />
    <ConcernsSection />
    <MethodsSection />
    <AboutTherapy />
    <PricesSection />
    <SpecialistFaq specialist="adult" />
    <Reviews specialist="adult" requestedPage={reviewPage} />
  </main>;
}
