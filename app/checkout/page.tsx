import type {Metadata} from "next";
import {CheckoutFlow} from "@/components/checkout-flow";
export const metadata:Metadata={title:"Checkout"};
export default function CheckoutPage(){return <main><section className="section checkout-section"><p className="eyebrow">A FEW DETAILS BEFORE WE SEND IT YOUR WAY</p><h1 className="search-title">Your order, <em>with care.</em></h1><CheckoutFlow/></section></main>}
