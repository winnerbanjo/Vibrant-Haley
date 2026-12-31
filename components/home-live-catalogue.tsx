"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { getCategories, getProducts } from "@/lib/nile/catalogue";
import type { NileCategory, NileProduct } from "@/lib/nile/types";
import { HeroCarousel } from "@/components/hero-carousel";
import { WishlistToggle } from "@/components/storefront-actions";

const money=(value:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(value);

export function HomeLiveCatalogue(){
  const [products,setProducts]=useState<NileProduct[]>([]);
  const [categories,setCategories]=useState<NileCategory[]>([]);
  const [loading,setLoading]=useState(true);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{let active=true;Promise.all([getProducts(),getCategories()]).then(([p,c])=>{if(active){setProducts(p);setCategories(c);setFailed(false)}}).catch(()=>{if(active)setFailed(true)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return <>
    <HeroCarousel products={products} categories={categories}/>
    <section id="categories" className="section category-section"><div className="section-heading"><div><p className="eyebrow">A LITTLE SOMETHING FOR EVERY RITUAL</p><h2>Shop by <em>category</em></h2></div><Link className="underlined-link" href="/shop">View everything <ArrowRight size={15}/></Link></div>
      <div className="category-grid">{categories.length?categories.slice(0,6).map((c,i)=><Link className={`category-tile category-tone-${i%4}`} href={`/categories/${c.slug}`} key={c.id}><span className="category-number">0{i+1}</span><span className="category-name">{c.name}</span><ArrowUpRight size={18}/></Link>):<div className="catalogue-note"><Sparkles size={17}/><span>{loading?"Loading the collection…":failed?"Our online collection is temporarily unavailable. Please contact us for product enquiries.":"Our curated collection is being prepared."}</span></div>}</div>
    </section>
    <section className="section beauty-section"><div className="section-heading"><div><p className="eyebrow">A FEW OF OUR FAVOURITES</p><h2>The beauty <em>edit</em></h2></div><Link className="underlined-link" href="/shop">Shop all products <ArrowRight size={15}/></Link></div>
      {products.length?<div className="product-grid">{products.slice(0,4).map(p=><article className="product-card" key={p.id}><Link href={`/products/${p.slug}`} className="product-photo">{p.image?<Image src={p.image} alt={p.name} fill sizes="(max-width: 700px) 50vw, 25vw" className="product-image"/>:<div className="product-placeholder"><span>V H</span></div>}<span className="quick-view">Discover <ArrowUpRight size={14}/></span></Link><WishlistToggle productId={p.id} name={p.name}/><div className="product-meta"><Link href={`/products/${p.slug}`} className="product-name">{p.name}</Link><span className="product-price">{money(p.price)}</span></div></article>)}</div>:<div className="catalogue-note product-note"><span>{loading?"Loading live products…":failed?<>The online collection is temporarily unavailable. <Link href="/contact">Contact us for help.</Link></>:"No products are available right now."}</span></div>}
    </section>
  </>;
}
