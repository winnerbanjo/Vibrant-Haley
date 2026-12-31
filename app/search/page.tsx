"use client";
import {useEffect,useState} from "react";
import {useSearchParams} from "next/navigation";
import {getProducts} from "@/lib/nile/catalogue";
import type {NileProduct} from "@/lib/nile/types";
import {ProductGrid} from "@/components/product-grid";
import {SearchBox} from "@/components/search-box";
export default function SearchPage(){const params=useSearchParams();const q=params.get("q")??"";const[products,setProducts]=useState<NileProduct[]>([]);const[loading,setLoading]=useState(true);const[failed,setFailed]=useState(false);useEffect(()=>{let active=true;getProducts().then(p=>{if(active)setProducts(p)}).catch(()=>{if(active)setFailed(true)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);const result=products.filter(p=>`${p.name} ${p.description??""}`.toLowerCase().includes(q.toLowerCase()));return <main><section className="section"><p className="eyebrow">FIND YOUR NEXT FAVOURITE</p><h2 className="search-title">Search the <em>edit</em></h2><SearchBox initialQuery={q}/>{q&&!loading&&!failed&&<p className="search-summary">{result.length} results for “{q}”</p>}<ProductGrid products={result} emptyMessage={loading?"Loading live products…":failed?"The online collection is temporarily unavailable. Please contact us for product enquiries.":q?"No products matched your search. Try another word.":"Search for a product or browse the collection."}/></section></main>}
