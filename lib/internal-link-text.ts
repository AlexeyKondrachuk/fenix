import { getServicePageDetails } from "./service-options";
import type { Service } from "../generated/prisma/client";
import { getServiceBlocks, serviceBlockLabels, serviceListItemKey, serviceListItems } from "./service-content";

export type LinkBlock = { key: string; label: string; text: string };
export type LinkRange = { start: number; end: number; href: string };
export type InternalLinkRanges = Map<string, (LinkRange & { phrase: string })[]>;

export const catalogSource = "catalog";
export const catalogSubgroupId = (category: string, title: string) => `catalog-${category}-${encodeURIComponent(title)}`;
export const catalogHeading = "Услуги центра «Феникс»";
export const catalogIntro = "Психотерапия для взрослых и помощь детям и родителям. Выберите направление, чтобы узнать, как проходит работа и как записаться.";
export const normalizeLinkText = (text: string) => text.replace(/\r\n?/g, "\n");

export function serviceLinkBlocks(service: Service) {
  const { template } = getServicePageDetails(service.pageDetails, service.specialist, service.category);
  const content = getServiceBlocks(service.pageDetails, service.content);
  const contentParagraphs = content.flatMap(({ id, type, value }): LinkBlock[] => {
    const label = serviceBlockLabels[type];
    if (type === "photo" || type === "faq") return [];
    if (type === "list") return serviceListItems(value).map((text, index) => ({ key: serviceListItemKey(id, index), label, text }));
    return [{ key: id, label, text: value }];
  });
  const hero = [
    { key: "title", label: "Название", text: service.title },
    { key: "summary", label: "Краткое описание", text: service.summary },
  ].filter(({ text }) => text.trim());
  return { template, content, blocks: [...hero, ...contentParagraphs] };
}
