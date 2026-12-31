import type {Metadata} from "next";
import {ProductLiveDetail} from "@/components/product-live-detail";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const{slug}=await params;return{title:slug.replace(/-/g," ")}}
export default async function ProductPage({params}:{params:Promise<{slug:string}>}){const{slug}=await params;return <ProductLiveDetail slug={slug}/>}
