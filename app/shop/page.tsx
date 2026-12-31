import type {Metadata} from "next";
import {ShopLiveCatalogue} from "@/components/shop-live-catalogue";
export const metadata:Metadata={title:"Shop all"};
export default async function ShopPage({searchParams}:{searchParams:Promise<{sort?:string;category?:string}>}){const query=await searchParams;return <main><ShopLiveCatalogue query={query}/></main>}
