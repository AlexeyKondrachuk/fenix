import type { NextConfig } from "next";
import { catalogSubgroupId } from "./lib/internal-link-text";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/holotropnoe-dyhanie", destination: "/uslugi/holotropnoe-dyhanie", permanent: true },
      { source: "/telesno-orientirovannaya-terapiya", destination: "/uslugi/telesno-orientirovannaya-terapiya", permanent: true },
      { source: "/dpdg", destination: "/uslugi/dpdg", permanent: true },
      { source: "/dyhanie-muzyka-dvizhenie", destination: "/uslugi/dyhanie-muzyka-dvizhenie", permanent: true },
      { source: "/vsd", destination: "/uslugi/vsd", permanent: true },
      { source: "/medicinskiy-centr-feniks", destination: "/contacts#requisites", permanent: true },
      { source: "/psihoterapevticheskiy-intensiv", destination: "/treningi/psihoterapevticheskiy-intensiv", permanent: true },
      { source: "/psihoterapevt-onlayn", destination: "/uslugi?category=formats#catalog-service-doc-service-formats-onlayn-konsultatsiya-psikhologa", permanent: true },
      {
        source: "/psihosomaticheskie-zabolevaniya",
        destination: `/uslugi?category=adult#${encodeURIComponent(catalogSubgroupId("adult", "Психосоматические расстройства"))}`,
        permanent: true,
      },
      { source: "/psihologicheskie-treningi", destination: "/treningi", permanent: true },
      { source: "/panicheskie-ataki", destination: "/uslugi/panicheskie-ataki-i-panicheskoe-rasstroystvo", permanent: true },
      { source: "/metody-psihoterapii", destination: "/uslugi?category=methods#methods", permanent: true },
      { source: "/kontakty-feniks", destination: "/contacts", permanent: true },
      { source: "/sections/contacts", destination: "/contacts", permanent: true },
      { source: "/sections/psychotherapist", destination: "/psyhoterapevt", permanent: true },
      { source: "/sections/child-psychology", destination: "/detskiy-psiholog", permanent: true },
      { source: "/sections/training", destination: "/treningi", permanent: true },
      { source: "/sections/group-training", destination: "/treningi", permanent: true },
      { source: "/sections/individual-training", destination: "/treningi", permanent: true },
      { source: "/sections/online-training", destination: "/treningi", permanent: true },
    ];
  },
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  allowedDevOrigins: ["playfully-systematic-tailorbird.cloudpub.ru"],
};

export default nextConfig;
