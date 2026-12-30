import { nile } from "./client";
import type { NileCategory, NileProduct, NileStore, NileVariant } from "./types";

type Raw = Record<string, unknown>;
const text = (v: unknown) => typeof v === "string" ? v : "";
const num = (v: unknown) => Number(v ?? 0);
const slugify = (v: string) => v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function list(value: unknown): Raw[] {
  if (Array.isArray(value)) return value as Raw[];
  if (value && typeof value === "object") {
    const o = value as Raw;
    for (const key of ["products", "categories", "items", "data", "results"]) if (Array.isArray(o[key])) return o[key] as Raw[];
  }
  return [];
}
export function normalizeProduct(o: Raw): NileProduct {
  const imgs = [o.images, o.imageUrls, o.gallery].flatMap((v) => Array.isArray(v) ? v : []).map((v) => typeof v === "string" ? v : text((v as Raw)?.url)).filter(Boolean);
  const image = text(o.image) || text(o.imageUrl) || imgs[0] || text((o.thumbnail as Raw)?.url);
  const categoryValue = o.category;
  const listPrice = num(o.price ?? (o.pricing as Raw)?.price);
  const currentPrice = num(o.discountedPrice ?? o.price ?? (o.pricing as Raw)?.price);
  const variantValues=Array.isArray(o.productVariants)?o.productVariants:Array.isArray(o.variants)?o.variants:[];
  const variants = variantValues.map((value) => { const v=value as Raw;const attributes=Array.isArray(v.attributes)?v.attributes.map((item)=>{const a=item as Raw;const label=text((a.productAttribute as Raw)?.name);const val=text((a.attribute as Raw)?.name);return label&&val?`${label}: ${val}`:val}).filter(Boolean):[];const quantity=Number(v.quantity);return { id:text(v.uuid)||text(v.id), name:text(v.name)||text(v.title)||text(v.label)||attributes.join(", "), price:num(v.discountedPrice??v.price)||undefined, available:v.isAvailable!==false&&v.available!==false&&String(v.status??"").toLowerCase()!=="out of stock"&&(Number.isFinite(quantity)?quantity>0:true), image:text(v.image_url)||text(v.imageUrl) }; }).filter(v=>Boolean(v.id)) as NileVariant[];
  const productStatus=String(o.productStatus??o.status??"").toLowerCase();
  const stock=Number(o.stock??o.inventory);const stockUnavailable=variants.length?variants.every(v=>!v.available):Number.isFinite(stock)&&stock<=0;
  const available=o.inStock===false||o.isAvailable===false||o.available===false||["out_of_stock","unavailable","draft","archived"].includes(productStatus)||stockUnavailable?false:true;
  return {
    id: text(o.uuid) || text(o.id), slug: text(o.slug) || text(o.uuid) || text(o.id), name: text(o.name) || text(o.title),
    description: text(o.description), price: currentPrice, compareAtPrice: currentPrice < listPrice ? listPrice : num(o.compareAtPrice ?? o.originalPrice) || undefined,
    image, images: [...new Set([image,...imgs,...variants.map(v=>v.image)].filter(Boolean) as string[])],
    category: typeof categoryValue === "string" ? categoryValue : text((categoryValue as Raw)?.name) || text(o.categoryName), available, variants, createdAt: text(o.createdAt),
  };
}
export async function getStore() { return nile<NileStore>("/store"); }
export async function getStorefrontStatus() { return nile<Raw>("/status"); }
export function isExpectedStore(value: NileStore|Raw) {
  const expected = (process.env.NEXT_PUBLIC_EXPECTED_STORE ?? "vibranthaleyskincare").toLowerCase();
  const candidate=value as Raw;
  const raw = (candidate.store && typeof candidate.store === "object" ? candidate.store : candidate) as Raw;
  const identity = [raw.slug, raw.storeSlug, raw.storeUrl, raw.name, raw.storeName, raw.domain].map(text).map(v => v.toLowerCase().trim());
  return identity.some((value) => {
    const normalized = value.replace(/[^a-z0-9]/g, "");
    if (normalized === expected.replace(/[^a-z0-9]/g, "")) return true;
    try {
      const host = new URL(value.includes("://") ? value : `https://${value}`).hostname.toLowerCase();
      return host === expected || host.startsWith(`${expected}.`);
    } catch { return false; }
  });
}
async function verifyStore() {
  const store = await getStore();
  if (!isExpectedStore(store)) throw new Error("Nile store identity could not be verified for Vibrant Haley Skincare.");
}
export async function getProduct(id: string): Promise<NileProduct> {
  const data = await nile<Raw>(`/products/${encodeURIComponent(id)}`);
  const raw = (data?.product && typeof data.product === "object" ? data.product : data) as Raw;
  return normalizeProduct(raw);
}
export async function getProducts(): Promise<NileProduct[]> {
  await verifyStore();
  const all: NileProduct[] = [];
  for (let page = 1; page <= 100; page++) {
    const data = await nile<unknown>(`/products?page=${page}&limit=100`);
    const response = data && typeof data === "object" ? data as Raw : {};
    const batch = list(data).map(normalizeProduct).filter((p) => p.id && p.name);
    all.push(...batch);
    const meta = response.meta as Raw | undefined;
    const totalPages = num(meta?.totalPages);
    if (!batch.length || (totalPages > 0 && page >= totalPages) || (!totalPages && batch.length < 100)) break;
  }
  return all;
}
export async function getCategories(): Promise<NileCategory[]> {
  await verifyStore();
  const data = await nile<unknown>("/categories");
  return list(data).map((o) => { const name = text(o.name) || text(o.title); return { id: text(o.uuid) || text(o.id), slug: text(o.slug) || slugify(name), name, image: text(o.image) || text(o.imageUrl) || text((o.imageUrls as unknown[])?.[0]) }; }).filter((c) => c.id && c.name);
}
export async function getCategoryProducts(id: string): Promise<NileProduct[]> {
  await verifyStore();
  const products: NileProduct[] = [];
  for (let page = 1; page <= 100; page++) {
    const data = await nile<unknown>(`/categories/${encodeURIComponent(id)}/products?page=${page}&limit=100`);
    const response = data && typeof data === "object" ? data as Raw : {};
    const batch = list(data).map(normalizeProduct).filter((p) => p.id && p.name);
    products.push(...batch);
    const meta = response.meta as Raw | undefined;
    const pages = num(meta?.totalPages);
    if (!batch.length || (pages > 0 && page >= pages) || (!pages && batch.length < 100)) break;
  }
  return products;
}
