import type {Metadata} from "next";
import {getProducts} from "@/lib/nile/catalogue";
import {WishlistView} from "@/components/wishlist-view";
export const metadata:Metadata={title:"Wishlist"};
export default async function WishlistPage(){const products=await getProducts().catch(()=>[]);return <main><section className="section"><p className="eyebrow">THE LITTLE THINGS YOU LOVE</p><h1 className="search-title">Your <em>saved edit</em></h1><WishlistView products={products}/></section></main>}
