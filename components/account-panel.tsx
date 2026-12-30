"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { storefront } from "@/lib/storefront/api";
type Profile = { id?: string; fullName?: string; email?: string; phone?: string };
type Order = Record<string, unknown>;

export function AccountPanel({ mode = "profile" }: { mode?: "profile" | "orders" }) {
  const [email,setEmail]=useState("");const [otp,setOtp]=useState("");const [token,setToken]=useState("");const [profile,setProfile]=useState<Profile|null>(null);const [sent,setSent]=useState(false);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [orders,setOrders]=useState<Order[]>([]);
  async function load(accessToken:string) {
    try {
      const p=await storefront<Profile>("customers/auth/profile",{headers:{authorization:`Bearer ${accessToken}`}});
      setToken(accessToken);setProfile(p);
      if(mode==="orders") { const data=await storefront<unknown>("customers/auth/orders",{headers:{authorization:`Bearer ${accessToken}`}});setOrders(Array.isArray(data)?data:((data as {orders?:Order[]})?.orders??[])); }
    } catch { sessionStorage.removeItem("vhs-customer-token");setToken("");setProfile(null);setMessage("Your session has expired. Request a new sign-in code."); }
  }
  useEffect(()=>{
    const saved=sessionStorage.getItem("vhs-customer-token");if(!saved)return;
    let active=true;
    void (async()=>{try{const p=await storefront<Profile>("customers/auth/profile",{headers:{authorization:`Bearer ${saved}`}});if(!active)return;setToken(saved);setProfile(p);if(mode==="orders"){const data=await storefront<unknown>("customers/auth/orders",{headers:{authorization:`Bearer ${saved}`}});if(active)setOrders(Array.isArray(data)?data:((data as {orders?:Order[]})?.orders??[]));}}catch{sessionStorage.removeItem("vhs-customer-token");if(active)setMessage("Your session has expired. Request a new sign-in code.");}})();
    return()=>{active=false};
  },[mode]);
  async function sendCode(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");try{await storefront("customers/auth/sendOtp",{method:"POST",body:JSON.stringify({email})});setSent(true);setMessage("A sign-in code has been requested for this email.");}catch{setMessage("We couldn’t send a code. Please try again later.");}finally{setBusy(false)}}
  async function verify(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");try{const data=await storefront<{accessToken:string}>("customers/auth/verifyOtp",{method:"POST",body:JSON.stringify({email,otp})});sessionStorage.setItem("vhs-customer-token",data.accessToken);await load(data.accessToken);}catch{setMessage("That code could not be verified. Please check it and try again.");}finally{setBusy(false)}}
  function logout(){sessionStorage.removeItem("vhs-customer-token");setToken("");setProfile(null);setOrders([]);setMessage("You are signed out.");}
  if(profile&&token)return mode==="orders"?<div className="account-content"><p>Orders for {profile.email}</p>{orders.length?orders.map((o,i)=><article className="order-card" key={String(o.id??i)}><strong>Order {String(o.id??"")}</strong><span>{String(o.status??o.paymentStatus??"")}</span><span>{String(o.grandTotal??"")}</span></article>):<p>No orders were found for this account.</p>}<button className="text-button" onClick={logout}>Sign out</button></div>:<div className="account-content"><p>Signed in as <strong>{profile.email}</strong></p><p>{profile.fullName}</p><Link className="button button-outline" href="/orders">View order history</Link><button className="text-button" onClick={logout}>Sign out</button></div>;
  return <div className="account-content"><p>Enter your email and we’ll send a one-time sign-in code.</p>{!sent?<form className="account-form" onSubmit={sendCode}><label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label><button className="button button-dark" disabled={busy}>{busy?"Sending…":"Send code"}</button></form>:<form className="account-form" onSubmit={verify}><label>Six-digit code<input inputMode="numeric" autoComplete="one-time-code" required value={otp} onChange={e=>setOtp(e.target.value)} maxLength={6}/></label><button className="button button-dark" disabled={busy}>{busy?"Checking…":"Verify and sign in"}</button><button type="button" className="text-button" onClick={()=>{setSent(false);setMessage("")}}>Use a different email</button></form>}{message&&<p role="status">{message}</p>}</div>;
}
