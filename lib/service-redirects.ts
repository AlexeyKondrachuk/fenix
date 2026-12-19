export const serviceRedirects = [
  { source: "/holotropnoe-dyhanie", destination: "/uslugi/holotropnoe-dyhanie", permanent: true },
  { source: "/telesno-orientirovannaya-terapiya", destination: "/uslugi/telesno-orientirovannaya-terapiya", permanent: true },
  { source: "/dpdg", destination: "/uslugi/dpdg", permanent: true },
  { source: "/dyhanie-muzyka-dvizhenie", destination: "/uslugi/dyhanie-muzyka-dvizhenie", permanent: true },
  { source: "/vsd", destination: "/uslugi/vsd", permanent: true },
  { source: "/psihoterapevt-onlayn", destination: "/uslugi?category=formats#catalog-service-doc-service-formats-onlayn-konsultatsiya-psikhologa", permanent: true },
  { source: "/panicheskie-ataki", destination: "/uslugi/panicheskie-ataki-i-panicheskoe-rasstroystvo", permanent: true },
];

export function serviceRedirectSources(id: string, slugs: string[]) {
  return serviceRedirects.filter(({ destination }) =>
    destination.endsWith(`#catalog-service-${id}`) ||
    slugs.some(slug => destination === `/uslugi/${slug}`)
  ).map(item => item.source);
}
