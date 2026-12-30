import type {Metadata} from "next";
import {AccountPanel} from "@/components/account-panel";
export const metadata:Metadata={title:"Order history"};
export default function OrdersPage(){return <main><section className="section account-section"><p className="eyebrow">YOUR PAST ORDERS</p><h1 className="search-title">Order <em>history</em></h1><AccountPanel mode="orders"/></section></main>}
