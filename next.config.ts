import { serviceRedirects } from "./lib/service-redirects";
import type { NextConfig } from "next";
import { catalogSubgroupId } from "./lib/internal-link-text";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      ...serviceRedirects,
      { source: "/sections/meditations", destination: "/meditacii-online", permanent: true },
      { source: "/sections/tests", destination: "/psihologicheskie-testy", permanent: true },
      { source: "/medicinskiy-centr-feniks", destination: "/contacts#requisites", permanent: true },
      { source: "/psihoterapevticheskiy-intensiv", destination: "/treningi/psihoterapevticheskiy-intensiv", permanent: true },
      {
        source: "/psihosomaticheskie-zabolevaniya",
        destination: `/uslugi?category=adult#${encodeURIComponent(catalogSubgroupId("adult", "Психосоматические расстройства"))}`,
        permanent: true,
      },
      { source: "/psihologicheskie-treningi", destination: "/treningi", permanent: true },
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
