import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/nile/catalogue";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vibranthaleyskincare.com"; const [products,categories] = await Promise.all([getProducts().catch(()=>[]),getCategories().catch(()=>[])]); return [{url:base},{url:`${base}/shop`},...categories.map(c=>({url:`${base}/categories/${c.slug}`})),...products.map(p=>({url:`${base}/products/${p.slug}`}))]; }
