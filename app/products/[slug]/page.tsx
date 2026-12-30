import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProduct, getProducts } from "@/lib/nile/catalogue";
import { NileError } from "@/lib/nile/client";
import { merchant } from "@/config/merchant";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchase } from "@/components/product-purchase";
import { ProductGrid } from "@/components/product-grid";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug }=await params;const p=await getProduct(slug).catch(()=>null);if(!p)return{title:"Product"};return{title:p.name,description:p.description,openGraph:{title:p.name,description:p.description,images:p.images[0]?[p.images[0]]:[]}}; }
const money=(n:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug }=await params; let product;
  try { product=await getProduct(slug); } catch(error) { if(error instanceof NileError&&error.status===404)notFound(); return <main><section className="section cart-state"><h2>This product is unavailable right now.</h2><p>Please try again shortly or contact us for help.</p><Link className="button button-dark" href="/contact">Contact us</Link></section></main>; }
  const related=await getProducts().catch(()=>[]);const matching=related.filter(p=>p.id!==product.id&&p.category&&p.category===product.category).slice(0,4);
  const message=`Hello Vibrant Haley Skincare, I am interested in ${product.name}. Price: ${money(product.price)}. Product link: ${merchant.siteUrl}/products/${product.slug}. Please confirm availability.`;
  const schema={"@context":"https://schema.org","@type":"Product",name:product.name,description:product.description,image:product.images,sku:product.id,offers:{"@type":"Offer",priceCurrency:"NGN",price:product.price,availability:product.available?"https://schema.org/InStock":"https://schema.org/OutOfStock",url:`${merchant.siteUrl}/products/${product.slug}`}};
  return <main><section className="product-detail"><ProductGallery images={product.images} name={product.name}/><div className="detail-copy"><Link href="/shop" className="back-link"><ArrowLeft size={14}/> Continue browsing</Link>{product.category&&<p className="eyebrow detail-category">{product.category}</p>}<h1>{product.name}</h1><p className="detail-price">{money(product.price)}{product.compareAtPrice&&<del className="compare-price">{money(product.compareAtPrice)}</del>}</p><div className="detail-rule"/>{product.description&&<p className="detail-description">{product.description}</p>}<ProductPurchase productId={product.id} variants={product.variants} available={product.available!==false}/><p className="detail-support">Delivery availability and timing are confirmed with your order.</p><a className="product-enquiry" href={`https://wa.me/${merchant.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Ask us about this product <ArrowUpRight size={14}/></a></div></section>{matching.length>0&&<section className="section related-section"><div className="section-heading"><div><p className="eyebrow">MORE FROM THIS CATEGORY</p><h2>You may also <em>like</em></h2></div></div><ProductGrid products={matching}/></section>}<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/></main>;
}
