const adultDescriptions = new Map([
  ["Тревожные расстройства", "Тревога, страхи, напряжение"],
  ["Травма и кризисные состояния", "Тяжёлые жизненные переживания"],
  ["Телесные симптомы", "Неприятные телесные ощущения"],
  ["Депрессивные состояния", "Подавленность, апатия"],
  ["Психосоматические расстройства", "Психическое и физическое состояние"],
  ["Расстройства сна", "Трудности засыпания и сна"],
  ["Возрастные и ситуативные состояния", "Перемены и адаптация"],
  ["Расстройства, связанные с отношениями", "Трудности в близких отношениях"],
  ["Расстройства пищевого поведения", "Трудности в отношениях с едой и телом"],
  ["Зависимости и аддиктивное поведение", "Зависимости и повторяющиеся привычки"],
  ["Расстройства личности и эмоциональной регуляции", "Трудности с эмоциями и поведением"],
]);

export const catalogGroupNames: Record<string, string[]> = {
  adult: [...adultDescriptions.keys()],
  child: ["Особенности развития", "Трудности обучения", "Эмоциональные и социальные трудности"],
  methods: [
    "Работа с травмой и внутренними переживаниями",
    "Когнитивные и эмоциональные подходы",
    "Телесные и дыхательные практики",
    "Семейные и системные подходы",
    "Нейропсихологическая коррекция",
  ],
};

export function catalogSubgroups<Item extends { catalogGroup: string }>(category: string, items: Item[]) {
  const grouped = new Map<string, Item[]>();
  for (const item of items) {
    if (!item.catalogGroup) continue;
    const list = grouped.get(item.catalogGroup) ?? [];
    list.push(item);
    grouped.set(item.catalogGroup, list);
  }
  const titles = new Set([...(catalogGroupNames[category] ?? []), ...grouped.keys()]);
  return [...titles].flatMap(title => {
    const items = grouped.get(title);
    return items ? [{ title, items, description: category === "adult" ? adultDescriptions.get(title) : undefined }] : [];
  });
}
