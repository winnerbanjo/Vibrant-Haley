import type {Metadata} from "next";
import {CategoryLiveCatalogue} from "@/components/category-live-catalogue";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const{slug}=await params;return{title:slug.replace(/-/g," ")}}
export default async function CategoryPage({params}:{params:Promise<{slug:string}>}){const{slug}=await params;return <main><CategoryLiveCatalogue slug={slug}/></main>}
