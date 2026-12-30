"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { NileCategory, NileProduct } from "@/lib/nile/types";

type Campaign = { label: string; title: React.ReactNode; copy: string; cta: string; href: string; product?: NileProduct; companions: NileProduct[]; tone: string };
function categoryHref(categories: NileCategory[], matcher: RegExp) { const category = categories.find(c => matcher.test(c.name)); return category ? `/categories/${category.slug}` : "/shop"; }

export function HeroCarousel({ products, categories }: { products: NileProduct[]; categories: NileCategory[] }) {
  const serum = products.find(p => /serum|b3 source/i.test(`${p.name} ${p.category ?? ""}`));
  const body = products.find(p => /eos|lotion|moistur|body/i.test(`${p.name} ${p.category ?? ""}`));
  const campaigns: Campaign[] = [
    { label: "THE VIBRANT BEAUTY EDIT", title: <>Make time<br/>for <em>your skin.</em></>, copy: "Discover skincare and body care essentials for your everyday routine.", cta: "Shop the collection", href: "/shop", companions: products.slice(0,4), tone: "hero-blush" },
    { label: "THE BODY CARE EDIT", title: <>A little care.<br/><em>All over.</em></>, copy: "Discover body moisturisers and everyday essentials for your self-care moments.", cta: "Shop body care", href: categoryHref(categories,/body|moistur|lotion/i), product: body, companions: body ? [body] : [], tone: "hero-raspberry" },
    { label: "THE SERUM EDIT", title: <>Small bottles.<br/><em>Beautiful rituals.</em></>, copy: "Explore serums and find an essential for the routine that feels like yours.", cta: "Explore serums", href: categoryHref(categories,/serum/i), product: serum, companions: serum ? [serum] : [], tone: "hero-champagne" },
  ];
  const [active,setActive] = useState(0);
  const [paused,setPaused] = useState(false);
  useEffect(() => { const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; if (reduced||paused) return; const id = window.setInterval(() => setActive(v => (v + 1) % campaigns.length),6000); return () => window.clearInterval(id); }, [campaigns.length,paused]);
  const campaign = campaigns[active];
  const start = useState<{x:number;y:number}|null>(null);
  return <section className={`hero ${campaign.tone}`} aria-roledescription="carousel" aria-label="Beauty campaigns" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocusCapture={()=>setPaused(true)} onBlurCapture={()=>setPaused(false)} onTouchStart={e=>start[1]({x:e.touches[0].clientX,y:e.touches[0].clientY})} onTouchEnd={e=>{const x=start[0]?.x??e.changedTouches[0].clientX;const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>45)setActive(v=>(v+(dx<0?1:2))%3);start[1](null)}}>
    <Image className="hero-art" src={active===1?"/campaign-body-raspberry.png":active===2?"/campaign-serum-champagne.png":"/campaign-blush-studio.png"} alt={active===1?"Raspberry and cream body care campaign set":active===2?"Champagne and glass serum campaign set":"Blush and ivory skincare campaign set"} fill priority sizes="100vw"/>
    <div className="hero-copy" key={active}><p className="eyebrow">{campaign.label}</p><h1>{campaign.title}</h1><p className="hero-description">{campaign.copy}</p><div className="hero-actions"><Link className="button button-dark" href={campaign.href}>{campaign.cta} <ArrowRight size={16}/></Link>{active===0&&<Link href={categoryHref(categories,/face|serum/i)} className="text-link">Explore categories</Link>}</div></div>
    <div className="hero-products" key={`products-${active}`}>{campaign.companions.map((p,i)=>p.image&&<Link key={p.id} href={`/products/${p.slug}`} className={`hero-product hero-product-${i+1}`} aria-label={p.name}><Image src={p.image} alt={p.name} fill sizes="(max-width:760px) 24vw, 150px"/></Link>)}</div>
    <div className="hero-controls"><button onClick={()=>setActive(v=>(v+2)%3)} aria-label="Previous campaign"><ArrowLeft size={15}/></button><div className="hero-dots">{campaigns.map((c,i)=><button key={c.label} className={i===active?"selected":""} onClick={()=>setActive(i)} aria-label={`Show campaign ${i+1}`} aria-current={i===active?"true":undefined}/>)}</div><span>0{active+1} <i/> 03</span><button onClick={()=>setActive(v=>(v+1)%3)} aria-label="Next campaign"><ArrowRight size={15}/></button></div>
  </section>;
}
