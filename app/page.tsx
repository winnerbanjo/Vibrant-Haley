import Link from "next/link";
import { ArrowRight, ArrowUpRight, Camera } from "lucide-react";
import { merchant } from "@/config/merchant";
import { HomeLiveCatalogue } from "@/components/home-live-catalogue";

export default function Home() {
  return <main>
    <HomeLiveCatalogue/>
    <div className="editorial-ticker" aria-label="Skincare essentials, body care, everyday beauty"><div className="ticker-track">{[0,1,2,3].map((n)=><span key={n}>SKINCARE ESSENTIALS <b>·</b> BODY CARE <b>·</b> EVERYDAY BEAUTY <b>·</b> THE VIBRANT EDIT <b>·</b></span>)}</div></div>

    <section className="ritual-banner"><div className="ritual-image" role="img" aria-label="Warm blush skincare campaign backdrop"/><div className="ritual-copy"><p className="eyebrow">A MOMENT, JUST FOR YOU</p><h2>Care that fits<br/>into <em>your day.</em></h2><p>Build a routine around the products you love, at a pace that feels right.</p><Link className="button button-outline" href="/shop">Find your essentials <ArrowRight size={16}/></Link></div></section>

    <section className="about-strip"><p className="eyebrow">VIBRANT HALEY SKINCARE · AJAH, LAGOS</p><h2>Beauty in the little<br/><em>things we do for ourselves.</em></h2><Link className="underlined-link" href="/about">Meet Vibrant Haley <ArrowRight size={15}/></Link></section>
    <section className="connect-section"><div><p className="eyebrow">A NOTE FROM US</p><h2>Let&apos;s stay <em>connected.</em></h2><p>Follow along for skincare finds, new arrivals and a little everyday inspiration.</p><a className="button button-dark" href={merchant.instagram} target="_blank" rel="noreferrer"><Camera size={16}/> Follow us on Instagram</a></div><a className="whatsapp-link" href={`https://wa.me/${merchant.whatsapp}?text=${encodeURIComponent("Hello Vibrant Haley Skincare, I would like to make an enquiry about your products.")}`} target="_blank" rel="noreferrer">Need a hand choosing? <span>Chat with us on WhatsApp <ArrowUpRight size={15}/></span></a></section>
  </main>;
}
