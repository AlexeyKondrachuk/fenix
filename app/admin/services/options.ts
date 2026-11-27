export { categories } from "../../../lib/service-options";

export const destinations = [
  { value: "page", label: "Существующая страница" },
  { value: "anchor", label: "Раздел существующей страницы" },
  { value: "draft", label: "Отдельная страница услуги" },
  { value: "text", label: "Текст без ссылки" },
] as const;

export const anchors = [
  { value: "/psyhoterapevt#concerns", label: "Психотерапевт · С чем я работаю" },
  { value: "/psyhoterapevt#methods", label: "Психотерапевт · Методы психотерапии" },
  { value: "/psyhoterapevt#first-meeting-title", label: "Психотерапевт · Первая встреча" },
  { value: "/psyhoterapevt#prices", label: "Психотерапевт · Стоимость" },
  { value: "/detskiy-psiholog#child-education", label: "Детский психолог · Профессиональная подготовка" },
  { value: "/detskiy-psiholog#child-neuro-title", label: "Детский психолог · Нейропсихологическая диагностика" },
  { value: "/detskiy-psiholog#child-program-title", label: "Детский психолог · Программа коррекции" },
  { value: "/#parents", label: "Главная · Родителям" },
  { value: "/contacts#location-title", label: "Контакты · Как нас найти" },
  { value: "/contacts#contact-guide-title", label: "Контакты · Как с нами связаться" },
] as const;

export const anchorPages = [
  { path: "/", label: "Главная", blocks: [
    { id: "specialists", label: "Специалисты центра" },
    { id: "directions", label: "Кому мы помогаем" },
    { id: "meeting-title", label: "Как проходит первая встреча" },
    { id: "formats", label: "Форматы работы" },
    { id: "booking", label: "Запись на первую встречу" },
  ] },
  { path: "/psyhoterapevt", label: "Психотерапевт", blocks: [
    { id: "education", label: "Образование и экспертность" },
    { id: "qualifications", label: "Дипломы и сертификаты" },
  ] },
  { path: "/detskiy-psiholog", label: "Детский психолог", blocks: [
    { id: "child-booking-title", label: "Как записаться и подготовиться" },
  ] },
  { path: "/treningi", label: "Тренинги", blocks: [
    { id: "schedule", label: "Расписание групп" },
    { id: "training-contact", label: "Запись на тренинг" },
  ] },
  { path: "/articles", label: "Статьи", blocks: [
    { id: "article-categories", label: "Категории статей" },
  ] },
] as const;

export const availableAnchors = anchorPages.flatMap(({ path, label, blocks }) =>
  blocks.map(block => ({ value: `${path}#${block.id}`, label: `${label} · ${block.label}` })),
);

export type AnchorOption = { value: string; label: string };
export type ServiceState = { error?: string; saved?: boolean };
