import { cache } from "react";
import { db } from "./db";
import defaults from "./education-default.json";
import { childEducation } from "./child-education";
import { educationSpecialists, type EducationRole } from "./education-specialists";

export type Education = { description: string; items: string[] };

const childDescription = `Имею высшее психологическое образование и профессиональную переподготовку в области клинической психологии, детской нейропсихологии, сенсорной интеграции, детской и семейной психологии.

Регулярно повышаю профессиональную квалификацию у ведущих отечественных и зарубежных специалистов в области детского развития, нейропсихологии, нейрофизиологии, психотерапии и сенсорной интеграции.

В своей работе придерживаюсь комплексного подхода к развитию ребёнка, учитывая индивидуальные особенности его нервной системы, познавательной деятельности, эмоциональной сферы и сенсомоторного развития.

Особое внимание уделяю взаимодействию с родителями, поскольку семья играет важную роль в развитии ребёнка и закреплении приобретённых навыков в повседневной жизни.`;

export function validEducation(value: unknown, role: EducationRole): value is Education {
  if (!value || typeof value !== "object" || !("description" in value) || !("items" in value)) return false;
  return typeof value.description === "string" && (role === "child" || value.description.trim().length > 0) && value.description.length <= 5000
    && Array.isArray(value.items) && value.items.length <= 200
    && value.items.every(item => typeof item === "string" && item.trim().length > 0 && item.length <= 5000);
}

// Keep the original adult storage order, but show both editors in site order.
export function educationOrder(role: EducationRole, items: string[]) {
  return role === "adult" ? [...items].reverse() : items;
}

export const getEducation = cache(async (role: EducationRole): Promise<Education> => {
  const saved = await db().educationContent.findUnique({ where: { id: educationSpecialists[role].id } });
  if (saved && validEducation(saved, role)) {
    return { description: saved.description, items: educationOrder(role, saved.items) };
  }
  return role === "child"
    ? { description: childDescription, items: childEducation.map(([year, text]) => `${year} – ${text}`) }
    : { description: defaults.description, items: educationOrder(role, defaults.items) };
});
