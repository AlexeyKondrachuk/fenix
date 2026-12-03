import { getServicePageDetails, serviceDetailFields } from "./service-options";
import type { Service } from "../generated/prisma/client";

export type LinkBlock = { key: string; label: string; text: string };
export type LinkRange = { start: number; end: number; href: string };
export type InternalLinkRanges = Map<string, (LinkRange & { phrase: string })[]>;

export const catalogSource = "catalog";
export const catalogSubgroupId = (category: string, title: string) => `catalog-${category}-${encodeURIComponent(title)}`;
export const catalogHeading = "Услуги центра «Феникс»";
export const catalogIntro = "Психотерапия для взрослых и помощь детям и родителям. Выберите направление, чтобы узнать, как проходит работа и как записаться.";
export const normalizeLinkText = (text: string) => text.replace(/\r\n?/g, "\n");

export function serviceLinkBlocks(service: Service) {
  const { template, fields } = getServicePageDetails(service.pageDetails, service.specialist, service.category);
  const facts = serviceDetailFields.filter(({ key }) => key !== "preparation" && fields[key])
    .map(({ key, label }) => ({ key, label, text: fields[key] }));
  const sections = [
    { key: "content", label: "Об услуге", text: service.content },
    { key: "audience", label: "Кому подходит", text: service.audience },
    { key: "process", label: "Как проходит первая встреча", text: service.process },
    { key: "preparation", label: "Что подготовить к встрече", text: fields.preparation },
  ].flatMap(({ key, label, text }) => text?.trim() ? [{
    key, label,
    paragraphs: normalizeLinkText(text.trim()).split(/\n\s*\n/).map((text, index) => ({ key: `${key}:${index}`, label, text })),
  }] : []);
  const hero = [
    { key: "title", label: "Название", text: service.title },
    { key: "summary", label: "Краткое описание", text: service.summary },
  ].filter(({ text }) => text.trim());
  return { template, fields, facts, sections, blocks: [...hero, ...facts, ...sections.flatMap(section => section.paragraphs)] };
}
