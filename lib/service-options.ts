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
export const serviceCatalogItemId = (id: string) => `catalog-service-${id}`;
