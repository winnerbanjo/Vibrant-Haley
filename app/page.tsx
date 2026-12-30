import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Camera, Sparkles } from "lucide-react";
import { getCategories, getProducts, getStore, getStorefrontStatus, isExpectedStore } from "@/lib/nile/catalogue";
import { merchant } from "@/config/merchant";
import type { NileCategory, NileProduct, NileStore } from "@/lib/nile/types";
import { HeroCarousel } from "@/components/hero-carousel";
import { WishlistToggle } from "@/components/storefront-actions";

const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
async function catalogue() {
  try {
    const status=await getStorefrontStatus();const statusStore=(status.store??{}) as NileStore;
    if(!isExpectedStore(statusStore))throw new Error("Store identity could not be verified.");
    if(status.state!=="active")return{products:[] as NileProduct[],categories:[] as NileCategory[],store:statusStore,error:false,closed:true,notice:String(status.message??"This shop is temporarily unavailable.")};
    const[products,categories,store]=await Promise.all([getProducts(),getCategories(),getStore()]);
    return{products,categories,store,error:false,closed:false,notice:""};
  } catch { return { products: [] as NileProduct[], categories: [] as NileCategory[], store: null as NileStore|null, error: true, closed:false, notice:"" }; }
}

function ProductCard({ product }: { product: NileProduct }) {
  return <article className="product-card"><Link href={`/products/${product.slug}`} className="product-photo">
    {product.image ? <Image src={product.image} alt={product.name} fill sizes="(max-width: 700px) 50vw, 25vw" className="product-image"/> : <div className="product-placeholder"><span>V H</span></div>}
    <span className="quick-view">Discover <ArrowUpRight size={14}/></span></Link>
    <WishlistToggle productId={product.id} name={product.name}/><div className="product-meta"><Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link><span className="product-price">{money(product.price)}</span></div>
  </article>;
}

export default async function Home() {
  const { products, categories, error, closed, notice } = await catalogue();
  const featured = products.slice(0, 4);
  return <main>
    {closed?<section className="closed-store"><p className="eyebrow">VIBRANT HALEY SKINCARE</p><h1>We’ll be <em>right back.</em></h1><p>{notice}</p><Link href="/contact" className="button button-dark">Contact us</Link></section>:<HeroCarousel products={products} categories={categories}/>}
    <div className="editorial-ticker" aria-label="Skincare essentials, body care, everyday beauty"><div className="ticker-track">{[0,1,2,3].map((n)=><span key={n}>SKINCARE ESSENTIALS <b>·</b> BODY CARE <b>·</b> EVERYDAY BEAUTY <b>·</b> THE VIBRANT EDIT <b>·</b></span>)}</div></div>

    <section id="categories" className="section category-section"><div className="section-heading"><div><p className="eyebrow">A LITTLE SOMETHING FOR EVERY RITUAL</p><h2>Shop by <em>category</em></h2></div><Link className="underlined-link" href="/shop">View everything <ArrowRight size={15}/></Link></div>
      <div className="category-grid">{categories.length ? categories.slice(0, 6).map((c, i) => <Link className={`category-tile category-tone-${i%4}`} href={`/categories/${c.slug}`} key={c.id}><span className="category-number">0{i+1}</span><span className="category-name">{c.name}</span><ArrowUpRight size={18}/></Link>) : <div className="catalogue-note"><Sparkles size={17}/><span>{error?"Our online collection is temporarily unavailable. Please contact us for product enquiries.":"Our curated collection is being prepared."}</span></div>}</div>
    </section>

    <section className="section beauty-section"><div className="section-heading"><div><p className="eyebrow">A FEW OF OUR FAVOURITES</p><h2>The beauty <em>edit</em></h2></div><Link className="underlined-link" href="/shop">Shop all products <ArrowRight size={15}/></Link></div>
      {featured.length ? <div className="product-grid">{featured.map((p)=><ProductCard key={p.id} product={p}/>)}</div> : <div className="catalogue-note product-note"><span>{error?"The online collection is temporarily unavailable.":"No products are available right now."} {error&&<Link href="/contact">Contact us for help.</Link>}</span></div>}
    </section>

    <section className="ritual-banner"><div className="ritual-image" role="img" aria-label="Warm blush skincare campaign backdrop"/><div className="ritual-copy"><p className="eyebrow">A MOMENT, JUST FOR YOU</p><h2>Care that fits<br/>into <em>your day.</em></h2><p>Build a routine around the products you love, at a pace that feels right.</p><Link className="button button-outline" href="/shop">Find your essentials <ArrowRight size={16}/></Link></div></section>

    <section className="about-strip"><p className="eyebrow">VIBRANT HALEY SKINCARE · AJAH, LAGOS</p><h2>Beauty in the little<br/><em>things we do for ourselves.</em></h2><Link className="underlined-link" href="/about">Meet Vibrant Haley <ArrowRight size={15}/></Link></section>
    <section className="connect-section"><div><p className="eyebrow">A NOTE FROM US</p><h2>Let&apos;s stay <em>connected.</em></h2><p>Follow along for skincare finds, new arrivals and a little everyday inspiration.</p><a className="button button-dark" href={merchant.instagram} target="_blank" rel="noreferrer"><Camera size={16}/> Follow us on Instagram</a></div><a className="whatsapp-link" href={`https://wa.me/${merchant.whatsapp}?text=${encodeURIComponent("Hello Vibrant Haley Skincare, I would like to make an enquiry about your products.")}`} target="_blank" rel="noreferrer">Need a hand choosing? <span>Chat with us on WhatsApp <ArrowUpRight size={15}/></span></a></section>
  </main>;
}
