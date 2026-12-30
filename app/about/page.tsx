import type {Metadata} from "next";
import Link from "next/link";
import {getStore} from "@/lib/nile/catalogue";
import {merchant} from "@/config/merchant";
export const metadata:Metadata={title:"About us"};
export default async function AboutPage(){const store=await getStore().catch(()=>null);return <main><section className="about-page"><p className="eyebrow">VIBRANT HALEY SKINCARE · AJAH, LAGOS</p><h1>Beauty in the little<br/><em>things we do for ourselves.</em></h1><p>{store?.about||"Vibrant Haley Skincare brings together skincare and body care essentials for everyday routines. Explore our current collection or get in touch and we’ll be happy to help."}</p><Link href="/shop" className="button button-dark">Explore the collection</Link><p className="about-location">Find us in {store?.contact?.city||"Ajah"}, {store?.contact?.state||"Lagos"}.<br/>{merchant.address}</p></section></main>}
