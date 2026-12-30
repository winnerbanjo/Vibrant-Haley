import type {Metadata} from "next";
import {CartView} from "@/components/storefront-actions";
export const metadata:Metadata={title:"Shopping bag"};
export default function CartPage(){return <main><section className="section cart-page"><p className="eyebrow">YOUR VIBRANT HALEY EDIT</p><h1 className="search-title">Shopping <em>bag</em></h1><CartView/></section></main>}
