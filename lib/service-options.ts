export const categories = [
  { value: "adult", label: "Психотерапия для взрослых" },
  { value: "child", label: "Детская психология" },
  { value: "methods", label: "Методы и подходы" },
  { value: "formats", label: "Форматы работы" },
] as const;

export const serviceSpecialists = [
  { value: "adult", label: "Виталий Волков", href: "/psyhoterapevt" },
  { value: "child", label: "Алла Волкова", href: "/detskiy-psiholog" },
] as const;

export const servicePath = (slug: string) => `/uslugi/${slug}`;
export const serviceSeoTitleLimit = 120;
export const serviceSeoDescriptionLimit = 320;
export const serviceSummaryLimit = (category: string) => category === "methods" ? 600 : 300;
export const serviceCatalogItemId = (id: string) => `catalog-service-${id}`;

export const serviceTemplates = [
  { value: "adult", label: "Психотерапевт" },
  { value: "child", label: "Детский психолог" },
] as const;

export const serviceDetailFields = [
  { key: "age", label: "Возраст", limit: 100 },
  { key: "format", label: "Формат приёма", limit: 160 },
  { key: "duration", label: "Длительность", limit: 100 },
  { key: "price", label: "Стоимость", limit: 120 },
  { key: "preparation", label: "Что подготовить к встрече", limit: 2000 },
] as const;

export function getServicePageDetails(raw: unknown, specialist: string, category: string) {
  const data = raw && typeof raw === "object" && !Array.isArray(raw)
    ? raw as Record<string, unknown> : {};
  const selectedTemplate = data.template === "adult" || data.template === "child" ? data.template : "";
  const automaticTemplate = specialist === "child" || (!specialist && category === "child") ? "child" : "adult";
  const fields = Object.fromEntries(serviceDetailFields.map(({ key }) => {
    const value = data[key];
    return [key, typeof value === "string" ? value.trim() : ""];
  }));
  return { template: selectedTemplate || automaticTemplate, selectedTemplate, automaticTemplate, fields };
}
