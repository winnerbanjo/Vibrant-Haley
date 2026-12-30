import type {Metadata} from "next";
import Link from "next/link";
import {getCategories,getProducts} from "@/lib/nile/catalogue";
import {ProductGrid} from "@/components/product-grid";
export const metadata:Metadata={title:"Shop all"};
export default async function ShopPage({searchParams}:{searchParams:Promise<{sort?:string;category?:string}>}){
  const query=await searchParams;const loaded=await getProducts().then(products=>({products,error:false})).catch(()=>({products:[],error:true}));let products=loaded.products;const error=loaded.error;const categories=await getCategories().catch(()=>[]);
  if(query.category){const selected=categories.find(c=>c.slug===query.category||c.id===query.category);if(selected)products=products.filter(p=>p.category?.toLowerCase()===selected.name.toLowerCase())}
  if(query.sort==="price-asc")products=[...products].sort((a,b)=>a.price-b.price);else if(query.sort==="price-desc")products=[...products].sort((a,b)=>b.price-a.price);else products=[...products].sort((a,b)=>Date.parse(b.createdAt??"")-Date.parse(a.createdAt??""));
  return <main><section className="section"><div className="section-heading"><div><p className="eyebrow">THE VIBRANT BEAUTY EDIT</p><h2>Shop <em>all</em></h2></div><span className="product-price">{products.length} products</span></div><nav className="shop-filter-links"><Link href="/shop">All products</Link>{categories.map(c=><Link key={c.id} href={`/categories/${c.slug}`}>{c.name}</Link>)}</nav><form className="shop-sort"><label>Category<select name="category" defaultValue={query.category??""}><option value="">All categories</option>{categories.map(c=><option key={c.id} value={c.slug}>{c.name}</option>)}</select></label><label>Sort by<select name="sort" defaultValue={query.sort??"newest"}><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select></label><button className="button button-outline">Apply</button></form><ProductGrid products={products} emptyMessage={error?"The online collection is temporarily unavailable. Please contact us for product enquiries.":"No products match this view yet."}/></section></main>;
}
