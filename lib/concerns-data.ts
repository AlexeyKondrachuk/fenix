import cards from "./concerns-default.json";

// Keep the previous icon-based content intact in row 1.
export const concernsId = 2;
export const defaultConcerns = {
  title: "С чем я работаю",
  lead: "Когда привычный способ справляться с жизнью",
  emphasis: "больше не помогает",
  description: "Иногда мы понимаем, что что-то в нашей жизни идёт не так, но привычные мысли, чувства и реакции продолжают повторяться. Тревога, внутреннее напряжение, неудовлетворенность собой или ощущение тупика могут проявляться по-разному. Важно разобраться, что за ними стоит и что мешает двигаться дальше.",
  subtitle: "С чего начинается первая встреча",
  cards,
};
export type Concerns = typeof defaultConcerns;

export function validConcerns(value: unknown): value is Concerns {
  if (!value || typeof value !== "object") return false;
  const v = value as Concerns;
  const text = (s: unknown, max: number) => typeof s === "string" && s.trim().length > 0 && s.length <= max;
  return text(v.title, 200) && text(v.lead, 200) && text(v.emphasis, 200)
    && text(v.description, 1500) && text(v.subtitle, 500)
    && Array.isArray(v.cards) && v.cards.length > 0 && v.cards.length <= 30
    && v.cards.every(c => c && text(c.title, 200) && text(c.text, 1000));
}
