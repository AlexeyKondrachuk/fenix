import Link from "next/link";
import styles from "./Breadcrumbs.module.scss";
import JsonLd from "./JsonLd";
import { siteUrl } from "../lib/article-seo";

export type BreadcrumbItem = { label: string; href?: string };

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const origin = siteUrl();
  const breadcrumbs = items.filter((item, index) => item.href || index === items.length - 1);
  return <nav aria-label="Хлебные крошки" className={styles.breadcrumbs}>
    {origin && breadcrumbs.length >= 2 && <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map(({ label, href }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: label,
        ...(href ? { item: new URL(href, origin).href } : {}),
      })),
    }} />}
    <ol>{items.map((item, index) => <li key={`${index}-${item.label}`}>
      {index > 0 && <span aria-hidden="true">/</span>}
      {index < items.length - 1 && item.href
        ? <Link href={item.href}>{item.label}</Link>
        : <span aria-current={index === items.length - 1 ? "page" : undefined}>{item.label}</span>}
    </li>)}</ol>
  </nav>;
}
