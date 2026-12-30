"use client";
import {useEffect} from "react";
import {useCart} from "@/lib/storefront/cart-store";
import {merchant} from "@/config/merchant";
export function CheckoutHelp(){const items=useCart(s=>s.items);const refresh=useCart(s=>s.refresh);useEffect(()=>{void refresh()},[refresh]);const lines=items.map(i=>`${i.product?.name??"Product"} × ${i.quantity}`).join("; ");const message=`Hello Vibrant Haley Skincare, I’d like help completing my order${lines?` for ${lines}`:""}. Please confirm delivery options and the total.`;return <div className="checkout-help"><p>{items.length?`Your bag has ${items.length} line${items.length===1?"":"s"}.`:"We can help you choose products and arrange your order."}</p><a className="button button-dark" href={`https://wa.me/${merchant.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Confirm delivery and order on WhatsApp</a></div>}
