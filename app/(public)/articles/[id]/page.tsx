import type { Metadata } from "next";
import { cache } from "react";
import { articlePath, articleSeo, siteUrl } from "../../../../lib/article-seo";
import { titleSlug } from "../../../../lib/article-slug";
import Breadcrumbs from "../../../../components/Breadcrumbs";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import ArticlePhotos from "../../../../components/ArticlePhotos";
import InternalLinkText from "../../../../components/InternalLinkText";
import { getInternalLinkRanges } from "../../../../lib/internal-links";
import { normalizeLinkText } from "../../../../lib/internal-link-text";
import { articleByline, articleId, articleLinkRanges, mediaUrl, validBlock } from "../../../../lib/articles";
import { db } from "../../../../lib/db";
import styles from "../articles.module.scss";
import ArticleAuthorIcon from "../../../../components/icons/ArticleAuthorIcon";

const getArticle = cache(async (key: string) => {
  try { key = decodeURIComponent(key); } catch { notFound(); }
  const database = db();
  const current = await database.article.findFirst({
    where: { published: true, OR: [{ slug: key }, ...(articleId.test(key) ? [{ id: key }] : [])] },
    include: { categories: { orderBy: { name: "asc" } } },
  });
  if (current) return current;

  const previous = await database.articleSlugHistory.findUnique({
    where: { slug: key, article: { published: true } },
    include: { article: { include: { categories: { orderBy: { name: "asc" } } } } },
  });
  const normalized = titleSlug(key);
  const article = previous?.article ?? (normalized !== key
    ? await database.article.findUnique({ where: { slug: normalized, published: true }, include: { categories: { orderBy: { name: "asc" } } } })
    : null);
  if (!article) notFound();
  return article;
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const article = await getArticle((await params).id);
  const { title, description, image, imageAlt } = articleSeo(article);
  const origin = siteUrl();
  const url = `${origin || ""}${articlePath(article)}`;
  const images = image && origin ? [{ url: origin + image, alt: imageAlt || article.title }] : undefined;
  return { title, description, robots: { index: true, follow: true },
    alternates: { canonical: url },
    openGraph: { type: "article", title, description, url, siteName: "Феникс", locale: "ru_RU", modifiedTime: article.updatedAt.toISOString(), images },
    twitter: { card: images ? "summary_large_image" : "summary", title, description, images },
  };
}

export default async function Article({ params }: { params: Promise<{ id: string }> }) {
  const key = (await params).id;
  const article = await getArticle(key);
  if (article.slug && decodeURIComponent(key) !== article.slug) permanentRedirect(articlePath(article));
  const id = article.id;
  const origin = siteUrl();
  const seo = articleSeo(article);
  const blocks = Array.isArray(article.blocks) ? article.blocks.filter(validBlock) : [];
  const author = articleByline(blocks, article.author);
  const cover = blocks.find(block => block.type === "photo" && block.files.length > 0);
  const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: article.title,
    description: seo.description, dateModified: article.updatedAt.toISOString(), inLanguage: "ru",
    ...(article.categories.length ? { articleSection: article.categories.map(item => item.name) } : {}),
    ...(author ? { author: { "@type": "Person", name: author } } : {}),
    ...(origin ? { mainEntityOfPage: origin + articlePath(article), ...(seo.image ? { image: [origin + seo.image] } : {}) } : {}),
    publisher: { "@type": "Organization", name: "Феникс" } };
  const targetIds = [...new Set(blocks.flatMap(block =>
    block.type === "text" ? (block.links ?? []).map(link => link.articleId) : []))];
  const [internalLinks, targets] = await Promise.all([getInternalLinkRanges(`article:${id}`), targetIds.length ? db().article.findMany({
    where: { id: { in: targetIds, not: id }, published: true },
    select: { id: true, slug: true },
  }) : []]);
  const targetPaths = new Map(targets.map(target => [target.id, articlePath(target)]));
  return <main className={`${styles.main} ${styles.detail}${cover ? ` ${styles.detailWithCover}` : ""}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <Breadcrumbs items={[{ label: "\u0413\u043b\u0430\u0432\u043d\u0430\u044f", href: "/" }, { label: "\u0421\u0442\u0430\u0442\u044c\u0438", href: "/articles" }, { label: article.title }]} />
    <Link className={styles.back} href="/articles">← Все статьи</Link>
    <article className={`${styles.article}${cover ? ` ${styles.articleWithCover}` : ""}`}>
      <header className={styles.articleHeader}>
        <div className={styles.labels}>{article.categories.map(item => <Link key={item.id} className={styles.categoryLabel} href={`/articles?category=${item.id}`}>{item.name}</Link>)}</div>
        <h1><InternalLinkText text={article.title} ranges={internalLinks.get("title")} className={styles.articleLink} /></h1>
        {author && <p className={styles.articleAuthor}><ArticleAuthorIcon />{author}</p>}
      </header>
      {cover?.type === "photo" && <div className={styles.articleCover}>
        <ArticlePhotos id={id} files={cover.files} details={cover.details} />
      </div>}
      <div className={styles.articleBody}>
      {blocks.filter(block => block !== cover).map(block => {
        if (block.type === "photo") return <ArticlePhotos key={block.id} id={id} files={block.files} details={block.details} />;
        if (block.type === "video") {
          const file = block.files[0];
          if (!file) return null;
          const title = block.details?.[file]?.title?.trim();
          const description = block.details?.[file]?.description?.trim();
          return <figure key={block.id}>
            <video src={mediaUrl(id, file)} aria-label={title || "Видео к статье"} controls playsInline preload="metadata" style={{ maxWidth: "100%" }} />
            {(title || description) && <figcaption>
              {title && <strong>{title}</strong>}
              {description && <span>{description}</span>}
            </figcaption>}
          </figure>;
        }
        if (block.type !== "text") return null;
        const Tag = block.heading ? "h2" : "p";
        const existing = articleLinkRanges(block.text, block.links ?? []).flatMap(({ start, end, articleId }) => {
          const href = targetPaths.get(articleId);
          return href ? [{ href, start: normalizeLinkText(block.text.slice(0, start)).length,
            end: normalizeLinkText(block.text.slice(0, end)).length }] : [];
        });
        return <Tag key={block.id} style={{ fontFamily: block.font, color: block.color, fontSize: block.size, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          <InternalLinkText text={block.text} existing={existing} ranges={internalLinks.get(block.id)} className={styles.articleLink} />
        </Tag>;
      })}
      </div>
    </article>
  </main>;
}
