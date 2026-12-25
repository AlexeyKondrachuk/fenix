import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import { connection } from "next/server";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { siteUrl } from "../../lib/article-seo";
import { productionOrigin } from "../../lib/site-seo";

export async function generateMetadata(): Promise<Metadata> {
  const origin = siteUrl();
  const host = (await headers()).get("host");
  const index = process.env.NODE_ENV === "production" && origin === productionOrigin && host === new URL(productionOrigin).host;
  return {
    metadataBase: new URL(origin || productionOrigin),
    robots: { index, follow: index },
  };
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  await connection();
  return <><Header />{children}<Footer /></>;
}
