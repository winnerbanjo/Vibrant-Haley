"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { getStore } from "@/lib/nile/catalogue";
import type { NileStore } from "@/lib/nile/types";
import { useCart } from "@/lib/storefront/cart-store";
import { storefront } from "@/lib/storefront/api";

type DeliveryOption = { id: string; name: string; label: string; fee: number; note: string; city: string; state: string; pickup?: boolean };
// Nile Storefront API v1 does not return the merchant's manual zones yet.
// These storefront-managed options need to be kept in sync with operations.
const DELIVERY_OPTIONS: DeliveryOption[] = [
  { id: "ikorodu-home", name: "ikorodu {home delivery}", label: "Ikorodu home delivery", fee: 2500, note: "Within 24 hours", city: "Ikorodu", state: "Lagos" },
  { id: "ikorodu-roadside", name: "ikorodu {roadside}", label: "Ikorodu roadside handoff", fee: 1000, note: "Within 24 hours", city: "Ikorodu", state: "Lagos" },
  { id: "ikorodu-pickup", name: "pickup at ikorodu garage", label: "Pickup at Ikorodu Garage", fee: 500, note: "We’ll notify you when the order is ready for pickup", city: "Ikorodu", state: "Lagos", pickup: true },
  { id: "test-lagos-mainland", name: "TEST ONLY — Lagos Mainland", label: "TEST ONLY — Lagos Mainland", fee: 2500, note: "1–2 business days", city: "Lagos", state: "Lagos" },
  { id: "test-lagos-island", name: "TEST ONLY — Lagos Island & Lekki", label: "TEST ONLY — Lagos Island & Lekki", fee: 3500, note: "1–2 business days", city: "Lagos", state: "Lagos" },
  { id: "test-abuja-city", name: "TEST ONLY — Abuja City", label: "TEST ONLY — Abuja City", fee: 5000, note: "2–3 business days", city: "Abuja", state: "FCT - Abuja" },
  { id: "test-abuja-outskirts", name: "TEST ONLY — Abuja outskirts", label: "TEST ONLY — Abuja outskirts", fee: 6500, note: "3–5 business days", city: "Abuja", state: "FCT - Abuja" },
];
type PaymentChannel = "bankTransfer" | "cashOnDelivery";
type OrderResult = { id: number | string; amountDue?: number; grandTotal?: number; paymentStatus?: string };
type UploadResult = { downloadUrl?: string };
const money=(value:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(value);

export function CheckoutFlow(){
  const items=useCart(s=>s.items);const cartTotal=useCart(s=>s.total);const cartId=useCart(s=>s.cartId);const cartBusy=useCart(s=>s.busy);const cartError=useCart(s=>s.error);const refresh=useCart(s=>s.refresh);const clearCart=useCart(s=>s.clear);
  const[store,setStore]=useState<NileStore|null>(null);const[loading,setLoading]=useState(true);const[storeError,setStoreError]=useState("");
  const[deliveryId,setDeliveryId]=useState("");const[payment,setPayment]=useState<PaymentChannel|"">("");
  const[name,setName]=useState("");const[email,setEmail]=useState("");const[phone,setPhone]=useState("+234");const[address,setAddress]=useState("");
  const[submitting,setSubmitting]=useState(false);const[error,setError]=useState("");const[order,setOrder]=useState<OrderResult|null>(null);const[orderCartId,setOrderCartId]=useState<string|null>(null);const[paymentInfo,setPaymentInfo]=useState<Record<string,unknown>|null>(null);
  const[receiptFile,setReceiptFile]=useState<File|null>(null);const[receiptBusy,setReceiptBusy]=useState(false);const[receiptDone,setReceiptDone]=useState(false);const[receiptError,setReceiptError]=useState("");
  const delivery=DELIVERY_OPTIONS.find(o=>o.id===deliveryId);
  const subtotal=useMemo(()=>cartTotal||items.reduce((sum,item)=>sum+Number(item.price||0)*item.quantity,0),[cartTotal,items]);
  const total=subtotal+(delivery?.fee??0);
  const methods=store?.paymentMethods;
  const bankEnabled=Boolean(methods?.bankTransfer??methods?.payable?.bankTransfer);
  const codEnabled=Boolean(methods?.paymentOnDelivery??methods?.payable?.cashOnDelivery);
  const bankAccount=methods?.bankTransferAccounts?.[0];

  useEffect(()=>{let active=true;void Promise.all([refresh(),getStore()]).then(([,value])=>{if(active){setStore(value);setStoreError("")}}).catch(()=>{if(active)setStoreError("We couldn’t verify the live store payment settings. Please contact us before placing an order.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[refresh]);

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");
    if(!items.length){setError("Your bag is empty. Add a product before checkout.");return}
    if(!cartId){setError("Your bag is still loading. Please wait and try again.");return}
    if(!delivery){setError("Choose a delivery option so we can calculate the correct total.");return}
    if(!payment){setError("Choose bank transfer or cash on delivery.");return}
    if(!delivery.pickup&&!address.trim()){setError("Enter the full delivery address for the selected Ikorodu delivery option.");return}
    if(!store){setError(storeError||"Live store settings are unavailable. Please try again shortly.");return}
    setSubmitting(true);
    try{
      const fullPhone=phone.trim().startsWith("+")?phone.trim():`+234${phone.trim().replace(/^0/,"")}`;
      const payload={
        customerFullName:name.trim(),customerEmail:email.trim(),customerPhone:fullPhone,
        customerCity:delivery.city,customerState:delivery.state,customerCountry:"NG",cartId,currency:"NGN",salesChannel:"Headless",
        items:items.map(item=>({productId:item.productId,productName:item.product?.name??"Vibrant Haley product",productPrice:Number(item.price),quantity:item.quantity,productImage:item.product?.imageUrl??item.product?.images?.[0]??"",variantName:item.variant?.name??""})),
        shippingFee:delivery.fee,shippingAddress:delivery.pickup?"Pickup at Ikorodu Garage":address.trim(),shippingZoneName:delivery.name,
        subtotalAmount:subtotal,grandTotal:total,paymentChannel:payment,
      };
      const created=await storefront<OrderResult>("checkout",{method:"POST",headers:{"x-anonymous-cart-id":cartId},body:JSON.stringify(payload)});
      setOrder(created);setOrderCartId(cartId);
      try{
        const channel=payment==="bankTransfer"?"BANK_TRANSFER":"CASH_ON_DELIVERY";
        const started=await storefront<Record<string,unknown>>(`checkout/${created.id}/payment`,{method:"POST",headers:{"x-anonymous-cart-id":cartId},body:JSON.stringify({orderId:created.id,method:channel})});
        setPaymentInfo(started);
        const authUrl=typeof started.authorizationUrl==="string"?started.authorizationUrl:typeof started.paymentLink==="string"?started.paymentLink:"";
        if(authUrl)window.location.assign(authUrl);
      }catch(paymentError){setError(`Order ${created.id} was created, but Nile could not confirm the selected payment method. Please contact us before retrying. ${paymentError instanceof Error?paymentError.message:""}`)}
      await clearCart();
    }catch(e){setError(e instanceof Error?e.message:"We couldn’t create your order. Your bag is still saved so you can try again.")}
    finally{setSubmitting(false)}
  }

  async function submitReceipt(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setReceiptError("");
    if(!order){setReceiptError("Your order could not be found. Please contact the store before sending a receipt.");return}
    if(!receiptFile){setReceiptError("Choose a transfer receipt first.");return}
    if(!["image/jpeg","image/png","application/pdf"].includes(receiptFile.type)){setReceiptError("Upload a JPG, PNG, or PDF receipt.");return}
    if(receiptFile.size>8*1024*1024){setReceiptError("The receipt must be 8 MB or smaller.");return}
    setReceiptBusy(true);
    try{
      const form=new FormData();form.append("file",receiptFile);
      const uploaded=await storefront<UploadResult>("upload",{method:"POST",body:form});
      if(!uploaded.downloadUrl)throw new Error("Nile did not return a receipt link. Please try again or contact the store.");
      await storefront(`checkout/${order.id}/proof`,{method:"PUT",headers:orderCartId?{"x-anonymous-cart-id":orderCartId}:{},body:JSON.stringify({proofUrl:uploaded.downloadUrl})});
      setReceiptDone(true);setReceiptFile(null);
    }catch(e){setReceiptError(e instanceof Error?e.message:"We couldn’t send your receipt. Please try again.")}
    finally{setReceiptBusy(false)}
  }

  if(order)return <section className="checkout-success"><p className="eyebrow">ORDER CONFIRMED</p><h2>Thank you, {name.trim().split(/\s+/)[0]||"there"}.</h2><p className="order-success-message">Your order has been placed successfully. Your order number is <strong>#{order.id}</strong>.</p><p>Total due is <strong>{money(Number(order.amountDue??order.grandTotal??total))}</strong>.</p>{error&&<p className="checkout-error" role="alert">{error}</p>}{payment==="bankTransfer"?<div className="checkout-bank"><h3>Bank transfer next steps</h3>{bankAccount?<><p><strong>{bankAccount.bankName??bankAccount.label}</strong><br/>Account name: {bankAccount.accName}<br/>Account number: <strong>{bankAccount.accNo}</strong></p>{bankAccount.instructions&&<p>{bankAccount.instructions}</p>}</>:<p>Our team will send you verified bank details. Please wait for those details before transferring.</p>}<p>Use order #{order.id} as the transfer reference. Payment stays pending until the store verifies it.</p>{receiptDone?<p className="receipt-success" role="status">Receipt received for order #{order.id}. The store will verify the transfer and update your order.</p>:<form className="receipt-upload" onSubmit={submitReceipt}><label htmlFor="transfer-receipt">Upload transfer receipt</label><input id="transfer-receipt" type="file" accept="image/jpeg,image/png,application/pdf" onChange={e=>{setReceiptFile(e.target.files?.[0]??null);setReceiptError("")}}/><small>JPG, PNG, or PDF · up to 8 MB. Upload after you have transferred using the verified bank details.</small>{receiptError&&<p className="checkout-error" role="alert">{receiptError}</p>}<button className="button button-dark" disabled={receiptBusy||!receiptFile}>{receiptBusy?"Sending receipt…":"Send receipt for verification"}</button></form>}</div>:<div className="checkout-bank"><h3>Cash on delivery</h3><p>Your order is confirmed. We’ll contact you to confirm delivery timing and payment on delivery.</p></div>}{paymentInfo&&typeof paymentInfo.message==="string"&&<p>{paymentInfo.message}</p>}<p className="receipt-success" role="status">A confirmation is shown here. You can also check payment and order updates from your account using this email.</p><Link className="button button-outline" href="/orders">View order history</Link><Link className="button button-dark" href="/shop">Continue shopping</Link></section>;

  return <div className="checkout-layout">
    <form className="checkout-form" onSubmit={submit}>
      <section className="checkout-card"><p className="eyebrow">CONTACT</p><label>Full name<input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name"/></label><label>Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Phone number<input required type="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+234 800 000 0000"/></label></section>
      <section className="checkout-card"><p className="eyebrow">DELIVERY OPTION</p><p className="checkout-scope-note">Ikorodu delivery and pickup are store-arranged. Lagos and Abuja options marked TEST ONLY are sample manual rates for checkout testing and should be replaced with confirmed rates before taking real orders.</p><div className="delivery-options">{DELIVERY_OPTIONS.map(option=><label className={`delivery-option ${deliveryId===option.id?"selected":""}`} key={option.id}><input type="radio" name="delivery" value={option.id} checked={deliveryId===option.id} onChange={()=>setDeliveryId(option.id)}/><span><strong>{option.label}</strong><small>{option.note}</small></span><b>{money(option.fee)}</b></label>)}</div>{delivery&&!delivery.pickup&&<label>Full delivery address<textarea required autoComplete="street-address" value={address} onChange={e=>setAddress(e.target.value)} placeholder={`House number, street, area, ${delivery.city}, ${delivery.state}`} rows={3}/></label>}{delivery?.pickup&&<p className="pickup-note">Pickup point: Ikorodu Garage, Lagos. Your phone number is required so we can notify you when the order is ready.</p>}</section>
      <section className="checkout-card"><p className="eyebrow">PAYMENT</p>{loading?<p>Checking live payment methods…</p>:storeError?<p role="alert">{storeError}</p>:<div className="payment-options">{bankEnabled&&<label className={payment==="bankTransfer"?"selected":""}><input type="radio" name="payment" checked={payment==="bankTransfer"} onChange={()=>setPayment("bankTransfer")}/><span><strong>Bank transfer</strong><small>Transfer to the account shown after your order is created.</small></span></label>}{codEnabled&&<label className={payment==="cashOnDelivery"?"selected":""}><input type="radio" name="payment" checked={payment==="cashOnDelivery"} onChange={()=>setPayment("cashOnDelivery")}/><span><strong>Cash on delivery</strong><small>Pay when your order is delivered.</small></span></label>}{!bankEnabled&&!codEnabled&&<p>No payment methods are currently enabled. Please contact the store.</p>}</div>}</section>
      {cartError&&<p className="checkout-error" role="alert">{cartError}</p>}{error&&<p className="checkout-error" role="alert">{error}</p>}
      <button className="button button-dark checkout-submit" disabled={loading||cartBusy||submitting||!items.length||!delivery||!payment||Boolean(storeError)}>{submitting?"Creating your order…":"Place order"}</button>
      <p className="checkout-safe-note">Your total combines the live Nile cart with the store-managed delivery fee shown above. Nile rechecks product prices and stock when you place your order. Courier booking and tracking are currently handled by the store.</p>
    </form>
    <aside className="checkout-summary"><p className="eyebrow">ORDER SUMMARY</p>{items.length?items.map(item=><div className="checkout-line" key={`${item.productId}-${item.variantID??"base"}`}><div><strong>{item.product?.name??"Product"}</strong><small>Qty {item.quantity}{item.variant?.name?` · ${item.variant.name}`:""}</small></div><b>{money(Number(item.price||0)*item.quantity)}</b></div>):<p>Your bag is empty. <Link href="/shop">Shop products</Link></p>}<div className="checkout-total-line"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div className="checkout-total-line"><span>Delivery</span><strong>{delivery?money(delivery.fee):"Choose an option"}</strong></div><div className="checkout-grand-total"><span>Total</span><strong>{money(total)}</strong></div>{delivery&&<p className="checkout-delivery-summary">{delivery.label} · {delivery.note}</p>}</aside>
  </div>;
}
