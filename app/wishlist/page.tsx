import type {Metadata} from "next";
import {WishlistLiveView} from "@/components/wishlist-live-view";
export const metadata:Metadata={title:"Wishlist"};
export default function WishlistPage(){return <main><section className="section"><p className="eyebrow">THE LITTLE THINGS YOU LOVE</p><h1 className="search-title">Your <em>saved edit</em></h1><WishlistLiveView/></section></main>}
