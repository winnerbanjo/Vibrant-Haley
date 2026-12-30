"use client";
import Link from "next/link";
export default function ErrorPage({reset}:{error:Error&{digest?:string};reset:()=>void}){return <main className="section error-page"><p className="eyebrow">A MOMENT PLEASE</p><h1 className="search-title">We couldn’t load <em>this page.</em></h1><p>Try again, or get in touch and we’ll help.</p><div><button className="button button-dark" onClick={reset}>Try again</button><Link className="button button-outline" href="/contact">Contact us</Link></div></main>}
