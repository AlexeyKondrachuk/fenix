import { db } from "./db";

export async function getPageAnchors(path: string) {
  const prefix = path + "#";
  const records = await db().serviceAnchor.findMany({
    where: { href: { startsWith: prefix } },
    select: { href: true },
  });
  return new Set(records.map(({ href }) => href.slice(prefix.length)));
}
