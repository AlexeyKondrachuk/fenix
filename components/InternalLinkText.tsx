import { Fragment } from "react";
import Link from "next/link";
import { normalizeLinkText, type LinkRange } from "../lib/internal-link-text";

export default function InternalLinkText({ text, ranges = [], existing = [], className }: {
  text: string;
  ranges?: (LinkRange & { phrase: string })[];
  existing?: LinkRange[];
  className?: string;
}) {
  const content = normalizeLinkText(text);
  const links = [...existing, ...ranges.filter(range => content.slice(range.start, range.end) === range.phrase &&
    !existing.some(link => link.start < range.end && range.start < link.end))]
    .sort((a, b) => a.start - b.start);
  let end = 0;
  return <>{links.map(link => {
    if (link.start < end) return null;
    const before = content.slice(end, link.start);
    end = link.end;
    const text = content.slice(link.start, end);
    return <Fragment key={link.start}>{before}{link.href.includes("#")
      ? <a className={className} href={link.href}>{text}</a>
      : <Link className={className} href={link.href}>{text}</Link>}</Fragment>;
  })}{content.slice(end)}</>;
}
