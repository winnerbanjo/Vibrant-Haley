import Image from "next/image";
import Link from "next/link";
import type { NileProduct } from "@/lib/nile/types";
import { WishlistToggle } from "@/components/storefront-actions";

const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
export function ProductGrid({ products, emptyMessage="No products match this view yet. Please check back shortly." }: { products: NileProduct[]; emptyMessage?:string }) {
  if (!products.length) return <p className="catalogue-note">{emptyMessage}</p>;
  return <div className="product-grid">{products.map((p) => <article className="product-card" key={p.id}><Link href={`/products/${p.slug}`} className="product-photo">
    {p.image ? <Image src={p.image} alt={p.name} fill sizes="(max-width: 700px) 50vw, 25vw" className="product-image"/> : <div className="product-placeholder"><span>V H</span></div>}
    <span className="quick-view">Discover <span>↗</span></span>
  </Link><WishlistToggle productId={p.id} name={p.name}/><div className="product-meta"><Link href={`/products/${p.slug}`} className="product-name">{p.name}</Link><span className="product-price">{money(p.price)}{p.compareAtPrice&&<del className="compare-price">{money(p.compareAtPrice)}</del>}</span></div></article>)}</div>;
}
