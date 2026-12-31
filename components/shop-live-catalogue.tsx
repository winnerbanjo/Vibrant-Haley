"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {getCategories,getProducts} from "@/lib/nile/catalogue";
import {ProductGrid} from "@/components/product-grid";
import type {NileCategory,NileProduct} from "@/lib/nile/types";

export function ShopLiveCatalogue({query}:{query:{sort?:string;category?:string}}){
 const[products,setProducts]=useState<NileProduct[]>([]);const[categories,setCategories]=useState<NileCategory[]>([]);const[loading,setLoading]=useState(true);const[failed,setFailed]=useState(false);
 useEffect(()=>{let active=true;Promise.all([getProducts(),getCategories()]).then(([p,c])=>{if(active){setProducts(p);setCategories(c)}}).catch(()=>{if(active)setFailed(true)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 let visible=products;if(query.category){const selected=categories.find(c=>c.slug===query.category||c.id===query.category);if(selected)visible=visible.filter(p=>p.category?.toLowerCase()===selected.name.toLowerCase())}if(query.sort==="price-asc")visible=[...visible].sort((a,b)=>a.price-b.price);else if(query.sort==="price-desc")visible=[...visible].sort((a,b)=>b.price-a.price);else visible=[...visible].sort((a,b)=>Date.parse(b.createdAt??"")-Date.parse(a.createdAt??""));
 return <section className="section"><div className="section-heading"><div><p className="eyebrow">THE VIBRANT BEAUTY EDIT</p><h2>Shop <em>all</em></h2></div><span className="product-price">{loading?"Loading…":`${visible.length} products`}</span></div><nav className="shop-filter-links"><Link href="/shop">All products</Link>{categories.map(c=><Link key={c.id} href={`/categories/${c.slug}`}>{c.name}</Link>)}</nav><form className="shop-sort"><label>Category<select name="category" defaultValue={query.category??""}><option value="">All categories</option>{categories.map(c=><option key={c.id} value={c.slug}>{c.name}</option>)}</select></label><label>Sort by<select name="sort" defaultValue={query.sort??"newest"}><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select></label><button className="button button-outline">Apply</button></form><ProductGrid products={visible} emptyMessage={loading?"Loading live products…":failed?"The online collection is temporarily unavailable. Please contact us for product enquiries.":"No products match this view yet."}/></section>;
}
