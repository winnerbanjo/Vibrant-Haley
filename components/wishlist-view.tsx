"use client";
import Image from "next/image";
import Link from "next/link";
import { useWishlist } from "@/lib/storefront/wishlist-store";
import type { NileProduct } from "@/lib/nile/types";
import { WishlistToggle } from "./storefront-actions";
export function WishlistView({products}:{products:NileProduct[]}){const ids=useWishlist(s=>s.ids);const saved=products.filter(p=>ids.includes(p.id));const money=(n:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);return saved.length?<div className="product-grid">{saved.map(p=><article className="product-card" key={p.id}><Link href={`/products/${p.slug}`} className="product-photo">{p.image&&<Image src={p.image} alt={p.name} fill sizes="(max-width:700px) 50vw,25vw" className="product-image"/>}</Link><WishlistToggle productId={p.id} name={p.name}/><div className="product-meta"><Link className="product-name" href={`/products/${p.slug}`}>{p.name}</Link><span className="product-price">{money(p.price)}</span></div></article>)}</div>:<div className="cart-state"><h2>Your saved edit is <em>empty.</em></h2><p>Tap the heart on a product to keep it close.</p><Link className="button button-dark" href="/shop">Explore the collection</Link></div>}
