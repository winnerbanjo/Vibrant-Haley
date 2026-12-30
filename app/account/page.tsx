import type {Metadata} from "next";
import {AccountPanel} from "@/components/account-panel";
export const metadata:Metadata={title:"Customer account"};
export default function AccountPage(){return <main><section className="section account-section"><p className="eyebrow">YOUR VIBRANT HALEY ACCOUNT</p><h1 className="search-title">A little <em>closer.</em></h1><AccountPanel/></section></main>}
