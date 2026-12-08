import Link from "next/link";
import { catalogSubgroups } from "../../lib/catalog-groups";
import { catalogSubgroupId } from "../../lib/internal-link-text";
import { serviceCatalogItemId } from "../../lib/service-options";
import { getServiceCatalog, serviceHref } from "../../lib/services";
import styles from "./ServicesNavigation.module.scss";

type CatalogGroup = Awaited<ReturnType<typeof getServiceCatalog>>[number];
type CatalogItem = CatalogGroup["services"][number] | CatalogGroup["textItems"][number];
type MenuItem = { key: string; href: string; title: string; description?: string };
type MenuSubgroup = { key: string; title: string; items: MenuItem[] };

const panicId = "doc-service-adult-panicheskie-ataki-i-panicheskoe-rasstroystvo";
const directionLabels = new Map([
  ["Тревожные расстройства", "Тревожные расстройства"],
  ["Травма и кризисные состояния", "Психическая травма и кризисные состояния"],
  ["Телесные симптомы", "Телесные (психосоматические) симптомы"],
  ["Депрессивные состояния", "Депрессивные состояния"],
  ["Психосоматические расстройства", "Психосоматические расстройства"],
  ["Возрастные и ситуативные состояния", "Возрастные и ситуативные состояния"],
  ["Расстройства пищевого поведения", "Расстройства пищевого поведения"],
  ["Расстройства личности и эмоциональной регуляции", "Расстройства личности и эмоциональной регуляции"],
  ["Зависимости и аддиктивное поведение", "Зависимости и аддиктивное поведение"],
  ["Особенности развития", "Нарушения развития у детей"],
]);

const methodCopy = new Map([
  ["emdr-desensibilizatsiya-i-pererabotka-dvizheniem-glaz", ["EMDR", "Десенсибилизация и переработка движением глаз (терапия ПТСР, травм, фобий)."]],
  ["ifs-vnutrennie-semeynye-sistemy-shvartsa", ["IFS", "Внутренние семейные системы — работа с субличностями для гармонизации внутренних конфликтов."]],
  ["telesno-orientirovannaya-psikhoterapiya-top", ["Телесно-ориентированная психотерапия (ТОП)", "Работа с мышечными зажимами и телесными блоками."]],
  ["terapiya-somaticheskogo-perezhivaniya-sep-se-pitera-levina", ["Соматическое переживание (SE, Питер Левин)", "Работа с телесными проявлениями стресса."]],
  ["sstt-short-term-somatic-trauma-therapy", ["SSTT (Short-term Somatic Trauma Therapy)", "Краткосрочная соматическая терапия травмы."]],
  ["kholotropnoe-dykhanie", ["Холотропное дыхание", "Дыхательная практика для доступа к неосознанным переживаниям."]],
].map(([id, copy]) => [`doc-service-methods-${id}`, copy] as [string, string[]]));

const formatOrder = [
  "doc-service-formats-onlayn-konsultatsiya-psikhologa",
  "doc-service-formats-ochnaya-konsultatsiya-psikhologa-i-psikhoterapevta",
  "service-child-neuropsychology",
  "doc-service-formats-onlayn-konsultatsiya-detskogo-psikhologa-i-neyropsikhologa",
  "service-adult-group",
  "doc-service-formats-parnaya-semeynaya-konsultatsiya-semeynaya-psikhoterapiya",
];

function prioritize<T>(items: T[], order: Iterable<string>, key: (item: T) => string) {
  const ranks = new Map(Array.from(order, (value, index) => [value, index]));
  return items.toSorted((a, b) => (ranks.get(key(a)) ?? ranks.size) - (ranks.get(key(b)) ?? ranks.size));
}

function serviceItem(item: CatalogItem): MenuItem {
  return { key: item.id, title: item.title, href: serviceHref(item) || `/uslugi#${serviceCatalogItemId(item.id)}` };
}

export default async function ServicesNavigation() {
  const groups = await getServiceCatalog(true);
  const adult = groups.find(group => group.value === "adult")?.services ?? [];
  const child = groups.find(group => group.value === "child")?.services ?? [];
  const methodGroup = groups.find(group => group.value === "methods");
  const formatGroup = groups.find(group => group.value === "formats");
  const neuropsychology = formatGroup && child.find(item => item.id === "service-child-neuropsychology");
  const childDirections = child.filter(item => item !== neuropsychology);
  const panic = adult.find(item => item.id === panicId);
  const subgroups = [
    ...catalogSubgroups("adult", adult).map(group => ({ ...group, category: "adult" })),
    ...catalogSubgroups("child", childDirections).map(group => ({ ...group, category: "child" })),
  ];
  const directions: MenuSubgroup[] = prioritize(subgroups, directionLabels.keys(), group => group.title).map(group => ({
    key: catalogSubgroupId(group.category, group.title),
    title: directionLabels.get(group.title) ?? group.title,
    items: group.items.map(serviceItem),
  }));

  const methods = Array.from(methodCopy).flatMap(([id, [title, description]]) => {
    const item = methodGroup?.textItems.find(item => item.id === id);
    return item ? [{ ...serviceItem(item), title, description }] : [];
  });

  const formats = prioritize([
    ...formatGroup?.textItems ?? [],
    ...(neuropsychology ? [neuropsychology] : []),
  ], formatOrder, item => item.id).map(item => ({
    ...serviceItem(item),
    title: item === neuropsychology ? "Нейропсихологическая коррекция для детей" : item.title,
  }));

  const columns = [
    { title: "Направления помощи", items: [
      ...(panic ? [{ ...serviceItem(panic), title: "Паническое расстройство" }] : []),
      ...directions,
      ...[...adult, ...childDirections].filter(item => !item.catalogGroup && item !== panic).map(serviceItem),
    ] },
    { title: methodGroup?.label, items: methods, isMethod: true },
    { title: formatGroup?.label, items: formats },
  ];

  return <>
    <Link href="/uslugi" className={styles.all}>Все услуги</Link>
    <div className={styles.columns}>
      {columns.map(({ title, items, isMethod }) => items.length > 0 && (
        <section key={title} className={styles.column}>
          <h2>{title}</h2>
          <ul role="list">
            {items.map(item => (
              <li key={item.key}>
                {"items" in item ? (
                  <details className={styles.subgroup}>
                    <summary className={styles.withArrow}>{item.title}</summary>
                    <ul role="list">
                      {item.items.map(service => (
                        <li key={service.key}><Link href={service.href} prefetch={false}>{service.title}</Link></li>
                      ))}
                    </ul>
                  </details>
                ) : (
                  <Link href={item.href} prefetch={false} className={isMethod ? undefined : styles.withArrow}>
                    <strong>{item.title}</strong>
                    {"description" in item && item.description && <small>{item.description}</small>}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  </>;
}
