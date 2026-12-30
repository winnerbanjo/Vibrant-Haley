"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

type Hit = { uuid: string; slug?: string; name: string; imageUrl?: string; discountedPrice?: number; price: number };
export function SearchBox({ initialQuery = "" }: { initialQuery?: string }) {
  const [value,setValue]=useState(initialQuery);
  const [hits,setHits]=useState<Hit[]>([]);
  const [busy,setBusy]=useState(false);
  const [active,setActive]=useState(-1);
  const [open,setOpen]=useState(false);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const router=useRouter();
  const money=(n:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
  useEffect(()=>{
    if(timer.current)clearTimeout(timer.current);
    if(value.trim().length<2)return;
    timer.current=setTimeout(async()=>{
      setBusy(true);
      try{const response=await fetch(`/api/nile/products?search=${encodeURIComponent(value.trim())}&limit=6`,{cache:"no-store"});const body=await response.json();const object=body.responseObject??body;setHits(Array.isArray(object.products)?object.products:[])}
      catch{setHits([])}finally{setBusy(false)}
    },230);
    return()=>{if(timer.current)clearTimeout(timer.current)};
  },[value]);
  function choose(index:number){if(index>=0&&index<hits.length)router.push(`/products/${hits[index].slug??hits[index].uuid}`)}
  function onKeyDown(event:React.KeyboardEvent<HTMLInputElement>){
    if(event.key==="ArrowDown"){event.preventDefault();setOpen(true);setActive(i=>Math.min(hits.length-1,i+1))}
    else if(event.key==="ArrowUp"){event.preventDefault();setActive(i=>Math.max(0,i-1))}
    else if(event.key==="Enter"&&open&&active>=0){event.preventDefault();choose(active)}
    else if(event.key==="Escape")setOpen(false);
  }
  return <div className="searchbox">
    <form className="search-form" action="/search" role="search">
      <label htmlFor="search-q">Search products</label>
      <input id="search-q" name="q" placeholder="Try serum, body care…" value={value} onChange={e=>{setValue(e.target.value);setActive(-1);setOpen(true)}} onFocus={()=>setOpen(true)} onBlur={()=>window.setTimeout(()=>setOpen(false),140)} onKeyDown={onKeyDown} autoComplete="off" role="combobox" aria-autocomplete="list" aria-controls="product-suggestions" aria-expanded={open&&hits.length>0}/>
      <button className="button button-dark" aria-label="Search"><Search size={15}/> Search</button>
    </form>
    {open&&value.trim().length>=2&&hits.length>0&&<div id="product-suggestions" role="listbox" className="suggestion-list">{hits.map((product,index)=><Link role="option" aria-selected={active===index} href={`/products/${product.slug??product.uuid}`} key={product.uuid} className={active===index?"active":""} onMouseEnter={()=>setActive(index)}><span className="suggestion-image">{product.imageUrl&&<Image src={product.imageUrl} alt="" fill sizes="48px"/>}</span><span>{product.name}</span><strong>{money(product.discountedPrice??product.price)}</strong></Link>)}</div>}
    {busy&&<span className="search-loading">Finding products…</span>}
  </div>;
}
