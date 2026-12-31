"use client";
import {useEffect,useState} from "react";
import {getProducts} from "@/lib/nile/catalogue";
import type {NileProduct} from "@/lib/nile/types";
import {WishlistView} from "@/components/wishlist-view";
export function WishlistLiveView(){const[products,setProducts]=useState<NileProduct[]>([]);useEffect(()=>{let active=true;getProducts().then(p=>{if(active)setProducts(p)}).catch(()=>{});return()=>{active=false}},[]);return <WishlistView products={products}/>}
