import { db } from "./db";
import { parseServiceBlocks } from "./service-content";

export type FaqSpecialist = "adult" | "child";

export async function getSpecialistFaq(specialist: FaqSpecialist) {
  const row = await db().specialistFaq.findUnique({ where: { specialist } });
  return parseServiceBlocks(row?.blocks)?.filter(block => block.type === "faq") ?? [];
}
