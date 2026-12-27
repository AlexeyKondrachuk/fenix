export const serviceBlockLabels = {
  h2: "Заголовок H2",
  h3: "Подзаголовок H3",
  list: "Список",
  paragraph: "Абзац",
  photo: "Фото",
  faq: "Вопросы и ответы",
  legacy: "Текст услуги",
};

export const serviceBlockFonts = { manrope: "Manrope", georgia: "Georgia" };
export const serviceBlockBackgrounds = {
  none: "Без фона",
  milk: "Молочный",
  sage: "Шалфейный",
  peach: "Персиковый",
  green: "Зелёный",
  graphite: "Графитовый",
};
export const serviceBlockColors = {
  graphite: "Графитовый",
  green: "Зелёный",
  gold: "Золотой",
  "gold-line": "Светло-золотой",
  milk: "Молочный",
  sage: "Шалфейный",
  peach: "Персиковый",
};

export const photoWidths = [25, 33, 50, 75, 100] as const;
export const blockAlignments = { left: "Слева", center: "По центру", right: "Справа" };

export type ServiceBlock = {
  questions?: { question: string; answer: string }[];
  id: string;
  type: keyof typeof serviceBlockLabels;
  value: string;
  alt?: string;
  caption?: string;
  photoWidth?: typeof photoWidths[number];
  align?: keyof typeof blockAlignments;
  wrap?: boolean;
  font?: keyof typeof serviceBlockFonts;
  background?: keyof typeof serviceBlockBackgrounds;
  size?: number;
  color?: keyof typeof serviceBlockColors;
  textAlign?: keyof typeof blockAlignments;
  bold?: boolean;
  italic?: boolean;
  ordered?: boolean;
  legacyItemOffsets?: number[];
};
export const legacyBlockId = /^(content:\d+)(?::(\d+))?$/;
export const servicePhoto = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.jpg$/;
export const servicePhotoUrl = (file: string) => `/api/service-images/${file}`;
export const serviceListItems = (value: string) => value.split("\n").map(line => line.trim()).filter(Boolean);
export const serviceListItemKey = (id: string, index: number) => `${id}${legacyBlockId.test(id) ? ":item" : ""}:${index}`;

export const fontSizes = [12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48];

export function serviceBlockAppearance(block: ServiceBlock) {
  return {
    "data-font": block.font,
    "data-background": block.background,
    "data-color": block.color,
    style: {
      fontSize: block.size ? `${block.size / 16}rem` : undefined,
      fontWeight: block.bold === undefined ? undefined : block.bold ? 700 : 400,
      fontStyle: block.italic ? "italic" : undefined,
      textAlign: block.textAlign,
    },
  };
}

function validBlock(raw: unknown): raw is ServiceBlock {
  if (!raw || typeof raw !== "object") return false;
  const { caption, photoWidth, align, wrap } = raw as Partial<ServiceBlock>;
  if (caption !== undefined && (typeof caption !== "string" || caption.length > 500)) return false;
  if (photoWidth !== undefined && !photoWidths.includes(photoWidth)) return false;
  if (align !== undefined && (typeof align !== "string" || !Object.hasOwn(blockAlignments, align))) return false;
  if (wrap !== undefined && typeof wrap !== "boolean") return false;
  const { id, type, value, alt, font, background, size, color, textAlign, bold, italic, ordered, legacyItemOffsets } = raw as Partial<ServiceBlock>;
  if (type === "faq") {
    const { questions } = raw as Partial<ServiceBlock>;
    if (typeof value !== "string" || value.length > 300 || !Array.isArray(questions) || !questions.length ||
      !questions.every(item => item && typeof item.question === "string" && item.question.trim() && item.question.length <= 500 &&
        typeof item.answer === "string" && item.answer.trim() && item.answer.length <= 10000)) return false;
  }
  return typeof id === "string" && typeof type === "string" &&
    (legacyBlockId.test(id) || /^[a-f0-9-]{36}$/.test(id)) &&
    Object.hasOwn(serviceBlockLabels, type) && typeof value === "string" && !!value.trim() &&
    (size === undefined || fontSizes.includes(size)) &&
    (color === undefined || (type !== "photo" && type !== "faq" &&
      typeof color === "string" && Object.hasOwn(serviceBlockColors, color))) &&
    (textAlign === undefined || ((type === "h2" || type === "h3") &&
      typeof textAlign === "string" && Object.hasOwn(blockAlignments, textAlign))) &&
    (bold === undefined || typeof bold === "boolean") &&
    (italic === undefined || typeof italic === "boolean") &&
    (ordered === undefined || (type === "list" && typeof ordered === "boolean")) &&
    (alt === undefined || (typeof alt === "string" && alt.length <= 300)) &&
    (font === undefined || (typeof font === "string" && Object.hasOwn(serviceBlockFonts, font))) &&
    (background === undefined || (typeof background === "string" && Object.hasOwn(serviceBlockBackgrounds, background))) &&
    (legacyItemOffsets === undefined || (type === "list" && Array.isArray(legacyItemOffsets) &&
      legacyItemOffsets.length <= 40000 && legacyItemOffsets.every(offset => Number.isSafeInteger(offset) && offset >= 0))) &&
    (type === "photo" ? servicePhoto.test(value) : type === "h2" || type === "h3" ? value.length <= 300 : value.length <= 40000);
}

export function parseServiceBlocks(raw: unknown) {
  if (!Array.isArray(raw) || !raw.every(validBlock) || new Set(raw.map(block => block.id)).size !== raw.length) return null;
  return raw.map(({ id, type, value, questions, alt, caption, photoWidth, align, wrap, font, background, size, color, textAlign, bold, italic, ordered, legacyItemOffsets }) => ({
    id, type, value: type === "legacy" ? value.replace(/\r\n?/g, "\n") : value.replace(/\r\n?/g, "\n").trim(),
    ...(type === "faq" && questions ? { questions: questions.map(({ question, answer }) => ({
      question: question.trim(), answer: answer.trim(),
    })) } : {}),
    ...(size ? { size } : {}),
    ...(color ? { color } : {}),
    ...(textAlign ? { textAlign } : {}),
    ...(bold !== undefined ? { bold } : {}),
    ...(italic ? { italic } : {}),
    ...(ordered ? { ordered } : {}),
    ...(alt ? { alt: alt.trim() } : {}),
    ...(type === "photo" && caption?.trim() ? { caption: caption.trim() } : {}),
    ...(type === "photo" && photoWidth ? { photoWidth } : {}),
    ...(type === "photo" && align ? { align } : {}),
    ...(type === "photo" && wrap && align !== "center" && photoWidth !== 100 ? { wrap: true } : {}),
    ...(font ? { font } : {}),
    ...(background ? { background } : {}),
    ...(legacyItemOffsets ? { legacyItemOffsets } : {}),
  }));
}

const legacySubheadings = new Set([
  "Этапы классической холотерапии",
  "Миф первый",
  "Миф второй",
  "Миф третий",
  "Миф четвертый",
  "ДМД обладает рядом преимуществ:",
  "Результаты тренинга ДМД:",
  "Активация новых режимов работы мозга:",
  "Безопасная разрядка глубоких напряжений:",
  "Устранение психосоматических проблем:",
  "Освоение новых эмоциональных и телесных пространств:",
  "Преодоление привычных шаблонов и выход за их пределы:",
  "Увеличение свободы и удовлетворения жизнью:",
  "Нахождение новых решений и творческий прорыв:",
  "Расширение сознания:",
  "Этот практикум создан для вас, если:",
  "Важно!",
]);

// These ranges mark the original lists on the holotropic breathwork page.
const holotropicLists = [
  ["Проводится подробный инструктаж", "Завершение. Физиологическое дыхание"],
  ["панические атаки;", "зависимости (алкоголизм"],
  ["вспомните то, что не может найти дорогу", "поймёте, куда двигаться дальше."],
  ["Острые инфекционные заболевания.", "Возраст до 16 лет."],
  ["Профессиональный подход.", "Малая группа."],
  ["Волков В. В. – кандидат мед. наук", "Волкова А. В. – клинический психолог"],
];

function splitLegacyBlock(block: ServiceBlock, headings: Set<unknown>, listItems: Set<unknown>): ServiceBlock[] {
  const blocks: ServiceBlock[] = [];
  let offset = 0;
  let paragraphStart = 0;

  function addParagraph(end: number) {
    const raw = block.value.slice(paragraphStart, end);
    if (!raw.trim()) return;
    const start = paragraphStart + raw.length - raw.trimStart().length;
    blocks.push({ ...block, id: start ? `${block.id}:${start}` : block.id, type: "paragraph", value: raw.trim() });
  }

  for (const line of block.value.split("\n")) {
    const text = line.trim();
    const colon = text.indexOf(":") + 1;
    const heading = headings.has(text) ? text : colon && headings.has(text.slice(0, colon)) ? text.slice(0, colon) : "";
    if (heading || listItems.has(text)) {
      addParagraph(offset);
      const start = offset + line.length - line.trimStart().length;
      const previous = blocks.at(-1);
      if (!heading && previous?.type === "list") {
        previous.value += `\n${text}`;
        previous.legacyItemOffsets?.push(start);
      } else {
        blocks.push({
          ...block,
          id: start ? `${block.id}:${start}` : block.id,
          type: heading ? (legacySubheadings.has(heading) ? "h3" : "h2") : "list",
          value: heading || text,
          ...(!heading ? { legacyItemOffsets: [start] } : {}),
        });
      }
      paragraphStart = heading && heading !== text ? start + heading.length : offset + line.length + 1;
    }
    offset += line.length + 1;
  }
  addParagraph(block.value.length);
  return blocks;
}

export function getServiceBlocks(details: unknown, content: string | null): ServiceBlock[] {
  const data = details && typeof details === "object" ? details as Record<string, unknown> : {};
  const saved = parseServiceBlocks(data.contentBlocks);
  const blocks = saved ?? (content?.trim().replace(/\r\n?/g, "\n").split(/\n\s*\n/).map((value, index) => ({
    id: `content:${index}`, type: "legacy" as const, value,
  })) ?? []);
  const headings = new Set(Array.isArray(data.contentHeadings) ? data.contentHeadings : []);
  const listItems = new Set(Array.isArray(data.contentListItems) ? data.contentListItems : []);
  if (headings.has("Техника холотропного дыхания")) {
    const lines = blocks.filter(block => block.type === "legacy").flatMap(block => block.value.split("\n").map(line => line.trim()));
    for (const [first, last] of holotropicLists) {
      const start = lines.findIndex(line => line.startsWith(first));
      const end = lines.findIndex((line, index) => index > start && line.startsWith(last));
      if (start >= 0 && end > start) lines.slice(start, end + 1).filter(Boolean).forEach(line => listItems.add(line));
    }
  }
  return blocks.flatMap(block => block.type === "legacy" ? splitLegacyBlock(block, headings, listItems) : [block]);
}

export function categoryBlocks(category: { contentBlocks: unknown; description: string }): ServiceBlock[] {
  return parseServiceBlocks(category.contentBlocks) ?? (category.description.trim()
    ? [{ id: "content:0", type: "paragraph", value: category.description }]
    : []);
}
