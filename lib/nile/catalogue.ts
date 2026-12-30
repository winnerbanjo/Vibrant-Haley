import { nile } from "./client";
import type { NileCategory, NileProduct } from "./types";

type Raw = Record<string, unknown>;
const text = (v: unknown) => typeof v === "string" ? v : "";
const num = (v: unknown) => Number(v ?? 0);
function list(value: unknown): Raw[] {
  if (Array.isArray(value)) return value as Raw[];
  if (value && typeof value === "object") {
    const o = value as Raw;
    for (const key of ["products", "categories", "items", "data", "results"]) if (Array.isArray(o[key])) return o[key] as Raw[];
  }
  return [];
}
function product(o: Raw): NileProduct {
  const imgs = [o.images, o.gallery].flatMap((v) => Array.isArray(v) ? v : []).map((v) => typeof v === "string" ? v : text((v as Raw)?.url)).filter(Boolean);
  const image = text(o.image) || text(o.imageUrl) || imgs[0] || text((o.thumbnail as Raw)?.url);
  const categoryValue = o.category;
  return {
    id: text(o.uuid) || text(o.id), slug: text(o.slug) || text(o.uuid) || text(o.id), name: text(o.name) || text(o.title),
    description: text(o.description), price: num(o.price ?? (o.pricing as Raw)?.price), compareAtPrice: num(o.compareAtPrice ?? o.originalPrice) || undefined,
    image, images: image ? [image, ...imgs.filter((x) => x !== image)] : imgs,
    category: typeof categoryValue === "string" ? categoryValue : text((categoryValue as Raw)?.name), available: o.isAvailable === false || o.available === false ? false : true,
  };
}
export async function getStore() { return nile<Raw>("/store"); }
export async function getProducts(): Promise<NileProduct[]> {
  const data = await nile<unknown>("/products");
  return list(data).map(product).filter((p) => p.id && p.name);
}
export async function getCategories(): Promise<NileCategory[]> {
  const data = await nile<unknown>("/categories");
  return list(data).map((o) => ({ id: text(o.id) || text(o.uuid), slug: text(o.slug) || text(o.id) || text(o.uuid), name: text(o.name) || text(o.title), image: text(o.image) || text(o.imageUrl) })).filter((c) => c.id && c.name);
}
