import type { Metadata } from "next";
import "./globals.css";
import { CatalogRefresh } from "@/components/catalog-refresh";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {getCategories,getStore,isExpectedStore} from "@/lib/nile/catalogue";
import type {NileStore} from "@/lib/nile/types";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3002";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Vibrant Haley Skincare | Skincare & Body Care in Lagos", template: "%s | Vibrant Haley Skincare" },
  description: "Shop skincare, facial cleansers, serums and body care essentials from Vibrant Haley Skincare in Ajah, Lagos.",
  openGraph: { title: "Vibrant Haley Skincare", description: "Thoughtful skincare and body care essentials for your everyday ritual.", type: "website", url: site, images:["/campaign-blush-studio.png"] },
  robots: site.includes("localhost") ? { index: false, follow: false } : { index: true, follow: true },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [categories,rawStore]=await Promise.all([getCategories().catch(()=>[]),getStore().catch(()=>null)]);
  const store=rawStore&&isExpectedStore(rawStore)?rawStore as NileStore:null;
  return <html lang="en"><body><CatalogRefresh/><SiteHeader categories={categories} logo={store?.logo}/><div className="page-content">{children}</div><SiteFooter categories={categories}/></body></html>;
}
