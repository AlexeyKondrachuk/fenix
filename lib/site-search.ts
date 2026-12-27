export const searchQueryLimit = 120;

const sections = [
  { href: "/uslugi", label: "Услуги", keywords: "консультация методы форматы заболевания" },
  { href: "/articles", label: "Статьи", keywords: "публикации материалы" },
  { href: "/psihologicheskie-treningi", label: "Тренинги", keywords: "расписание группы психотерапия интенсив даты стоимость" },
  { href: "/#directions", label: "Направления", keywords: "помощь консультация психология" },
  { href: "/psyhoterapevt", label: "Психотерапевт", keywords: "психотерапия взрослые" },
  { href: "/detskiy-psiholog", label: "Детский психолог", keywords: "дети подростки" },
  { href: "/#parents", label: "Родителям", keywords: "родители семья" },
  { href: "/contacts", label: "Контакты", keywords: "адрес телефон почта запись Тольятти" },
];

export const normalizeSearchText = (value: string) => value.toLocaleLowerCase("ru").replaceAll("ё", "е");

export function searchWords(query: string) {
  const words = normalizeSearchText(query.slice(0, searchQueryLimit)).match(/[\p{L}\p{N}]+/gu) ?? [];
  return [...new Set(words)];
}

export function sectionMatches(words: string[]) {
  if (!words.length) return [];
  return sections.filter(({ label, keywords }) => {
    const text = normalizeSearchText(`${label} ${keywords}`);
    return words.every(word => text.includes(word));
  });
}

export const searchPath = (query: string, page = 1) =>
  `/search?q=${encodeURIComponent(query)}${page > 1 ? `&page=${page}` : ""}`;
