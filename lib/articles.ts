export const fonts = ["Arial", "Georgia", "Verdana", "Times New Roman", "Courier New"];
export const articleTextColors = [
  { value: "#000000", label: "Чёрный" },
  // Keep the brand colors in sync with app/styles/_variables.scss.
  { value: "#26342e", label: "Графитовый" },
  { value: "#183d32", label: "Тёмно-зелёный" },
  { value: "#e7ebdd", label: "Шалфейный" },
  { value: "#f5dfcf", label: "Персиковый" },
  { value: "#f7f6f2", label: "Молочный" },
] as const;

export const isArticleTextColor = (color: string) =>
  articleTextColors.some(({ value }) => value === color.toLowerCase());

export const photoLimit = 300 * 1024;
export const seoTitleLimit = 120;
export const articleAuthorLimit = 160;
export const seoDescriptionLimit = 320;
export const videoLimit = 50 * 1024 * 1024;
export const photoTypes = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };
export const videoTypes = { mp4: "video/mp4", webm: "video/webm" };
export const mediaTypes = { ...photoTypes, ...videoTypes };
export const articleId = /^[0-9a-f-]{36}$/;
export const mediaName = /^[0-9a-f-]{36}\.(jpg|png|webp|gif|mp4|webm)$/;
export const mediaTextLimit = 1000;
export type ArticleMediaDetails = Record<string, { alt?: string; title?: string; description?: string }>;
export type ArticleLink = { text: string; articleId: string };

export function articleLinkRanges(text: string, links: ArticleLink[]) {
  return links.map(link => {
    const start = text.indexOf(link.text);
    return { ...link, start, end: start + link.text.length };
  }).sort((first, second) => first.start - second.start);
}

export type Block =
  | { id: string; type: "text"; text: string; heading: boolean; font: string; color: string; size: number; links?: ArticleLink[] }
  | { id: string; type: "photo" | "video"; files: string[]; details?: ArticleMediaDetails };

const authorLabel = /^автор(?:\s+статьи)?\s*[:—–-]\s*(.+)$/iu;
const specialistByline = /^(?:Волков\s+Виталий\s+Владимирович|Виталий\s+(?:Владимирович\s+)?Волков|Волкова\s+Алла\s+Владимировна|Алла\s+(?:Владимировна\s+)?Волкова)$/iu;

export function articleByline(blocks: Block[], author?: string) {
  if (author?.trim()) return author.trim();
  const lines = blocks.flatMap(block => block.type === "text" ? block.text.split(/\r?\n/).map(line => line.trim()).filter(Boolean) : []);
  const labelled = lines.map(line => authorLabel.exec(line)?.[1].trim()).find(name => name && name.length <= articleAuthorLimit);
  return labelled ?? [lines[0], lines.at(-1)].find(line => line && specialistByline.test(line));
}

export function articleExcerpt(blocks: Block[], author?: string) {
  for (const block of blocks) {
    if (block.type !== "text" || block.heading) continue;
    const text = block.text.split(/\r?\n/).filter(line => {
      const trimmed = line.trim();
      return !author || (trimmed !== author && authorLabel.exec(trimmed)?.[1].trim() !== author);
    }).join("\n").trim();
    if (text) return text;
  }
  return "";
}

export function validBlock(value: unknown): value is Block {
  if (!value || typeof value !== "object") return false;
  const block = value as Block;
  if (typeof block.id !== "string" || !articleId.test(block.id)) return false;
  if (block.type === "text") {
    return typeof block.text === "string" && typeof block.heading === "boolean" &&
      fonts.includes(block.font) && /^#[0-9a-f]{6}$/i.test(block.color) &&
      Number.isInteger(block.size) && block.size >= 12 && block.size <= 96 &&
      (block.links === undefined || (Array.isArray(block.links) && block.links.every(link =>
        link && typeof link.text === "string" && link.text.trim() && link.text === link.text.trim() &&
        typeof link.articleId === "string" && articleId.test(link.articleId)) &&
        articleLinkRanges(block.text, block.links).every((range, index, ranges) =>
          range.start >= (ranges[index - 1]?.end ?? 0))));
  }
  return (block.type === "photo" || block.type === "video") && Array.isArray(block.files) &&
    (block.type === "photo" || block.files.length <= 1) && block.files.every(file =>
      typeof file === "string" && mediaName.test(file) &&
      Object.hasOwn(block.type === "photo" ? photoTypes : videoTypes, file.split(".")[1])) &&
    (block.details === undefined || (
      block.details !== null && typeof block.details === "object" && !Array.isArray(block.details) &&
      Object.entries(block.details).every(([file, details]) =>
        block.files.includes(file) && details && typeof details === "object" && !Array.isArray(details) &&
        Object.entries(details).every(([key, value]) =>
          (block.type === "photo" ? key === "alt" : key === "title" || key === "description") &&
          typeof value === "string" && value.length <= mediaTextLimit))
    ));
}

export function mediaUrl(id: string, file: string, admin = false) {
  return `${admin ? "/api/articles" : "/api/articles/media"}/${id}/${file}`;
}
