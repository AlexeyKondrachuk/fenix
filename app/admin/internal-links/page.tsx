import Link from "next/link";
import { redirect } from "next/navigation";
import { authorized } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { getInternalLinks, getLinkPages, getLinkSourceBlocks, getLinkTargets } from "../../../lib/internal-links";
import { normalizeLinkText } from "../../../lib/internal-link-text";
import site from "../../site.module.scss";
import { deleteInternalLink } from "./actions";
import LinkEditor from "./LinkEditor";
import SourcePicker from "./SourcePicker";
import styles from "./internal-links.module.scss";

export default async function InternalLinks({ searchParams }: {
  searchParams: Promise<{ source?: string; edit?: string }>;
}) {
  if (!await authorized()) redirect("/admin");
  const query = await searchParams;
  const pages = (await getLinkPages()).filter(page => page.source);
  const source = pages.find(page => page.value === query.source);
  const [blocks, links, targets] = await Promise.all([
    source ? getLinkSourceBlocks(source.value) : [],
    source ? getInternalLinks(source.value) : db().internalLink.findMany({
      orderBy: [{ source: "asc" }, { block: "asc" }, { start: "asc" }],
    }),
    getLinkTargets(),
  ]);
  const editing = source ? links.find(link => link.id === query.edit) : undefined;
  const pageUrl = `/admin/internal-links?source=${encodeURIComponent(source?.value ?? "")}`;
  const pagesByValue = new Map(pages.map(page => [page.value, page]));
  const targetsByValue = new Map(targets.map(target => [target.value, target]));
  const sourceLabel = (value: string) => pagesByValue.get(value)?.label ?? "Исходная страница недоступна";
  const listedLinks = source ? links : links.toSorted((a, b) => sourceLabel(a.source).localeCompare(sourceLabel(b.source), "ru"));

  return <main className={site.content}>
    <h1>Внутренние ссылки</h1>
    <SourcePicker key={source?.value} pages={pages} selected={source?.value ?? ""} />
    {source && <>
      <p><Link href={source.href} target="_blank">Открыть страницу на сайте ↗</Link></p>
      <h2>{editing ? "Редактирование ссылки" : "Новая ссылка"}</h2>
      {editing && <p><Link href={pageUrl}>Отменить редактирование</Link></p>}
      {blocks.length ? <LinkEditor key={editing?.id ?? source.value} source={source.value} editing={editing}
        blocks={blocks.map(block => ({ ...block, text: normalizeLinkText(block.text) }))}
        targets={targets.filter(target => target.value !== source.value)} /> : <p>На странице пока нет текста для выбора.</p>}
    </>}
    <h2>{source ? "Ссылки на этой странице" : "Все созданные ссылки"}</h2>
    {source && <p><Link href="/admin/internal-links">Показать все ссылки</Link></p>}
    {listedLinks.length ? <ul className={styles.links}>{listedLinks.map(link => {
        const text = blocks.find(block => block.key === link.block)?.text;
        const target = targetsByValue.get(link.target);
        const origin = pagesByValue.get(link.source);
        const matches = text !== undefined && normalizeLinkText(text).slice(link.start, link.start + link.phrase.length) === link.phrase;
        return <li key={link.id}>
          {!source && <p>{origin
            ? <Link href={`/admin/internal-links?source=${encodeURIComponent(link.source)}`}>{origin.label}</Link>
            : sourceLabel(link.source)}</p>}
          <p>«{link.phrase}» → {target
            ? <Link href={target.href} target="_blank">{target.label}</Link>
            : "Назначение недоступно"}</p>
          {source && !matches && <p>Фраза больше не найдена в выбранном месте.</p>}
          <div className={styles.linkActions}>
            {origin && <Link href={`/admin/internal-links?source=${encodeURIComponent(link.source)}&edit=${encodeURIComponent(link.id)}`}>Редактировать</Link>}
            <form action={deleteInternalLink.bind(null, link.source, link.id, !source)}><button type="submit">Убрать ссылку</button></form>
          </div>
        </li>;
      })}</ul> : <p>Ссылок пока нет.</p>}
  </main>;
}
