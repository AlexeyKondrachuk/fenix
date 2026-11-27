import { db } from "../../../lib/db";
import { anchors, availableAnchors } from "./options";

export async function getServiceAnchors() {
  const records = await db().serviceAnchor.findMany({ select: { href: true } });
  const enabled = new Set(records.map(record => record.href));
  return [...anchors, ...availableAnchors.filter(anchor => enabled.has(anchor.value))];
}
