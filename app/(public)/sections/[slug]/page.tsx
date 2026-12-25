import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { navigation, standalone } from "../../../../lib/navigation";
import { servicePath } from "../../../../lib/service-options";
import { getPublishedService } from "../../../../lib/services";
import styles from "../../../site.module.scss";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: true } };

export default async function Section({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "articles" || slug === "contacts") permanentRedirect("/" + slug);
  const section = [...standalone, ...navigation.flatMap(group => [...group.items])]
    .find(item => "slug" in item && item.slug === slug);
  if (!section) notFound();
  if (["individual-therapy", "group-therapy", "neuropsychology"].includes(slug) && await getPublishedService(slug)) {
    permanentRedirect(servicePath(slug));
  }

  return <>
    <main className={`${styles.content} ${styles.publicMain}`}>
      <h1>{section.label}</h1>
      <p>Раздел готовится к публикации.</p>
      <Link href="/">На главную</Link>
    </main>
  </>;
}
