import type { Metadata } from "next";

export const productionOrigin = "https://psyhoterapevt.pro";
const socialImage = "/web-app-manifest-512x512.png";

export const indexablePagePaths = [
  "/", "/psyhoterapevt", "/detskiy-psiholog", "/contacts",
  "/medicinskiy-centr-feniks", "/uslugi", "/psihologicheskie-treningi", "/articles",
] as const;

export function pageMetadata(path: string, title: string, description?: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      title,
      description,
      siteName: "Феникс",
      locale: "ru_RU",
      images: [{ url: socialImage, width: 512, height: 512, alt: "Феникс" }],
    },
    twitter: { card: "summary", title, description, images: [socialImage] },
  };
}
