import { NextRequest, NextResponse } from "next/server";
import { getStore, isExpectedStore } from "@/lib/nile/catalogue";

const apiBase = (process.env.NEXT_PUBLIC_NILE_API_URL ?? "https://api.nile.ng/storefront/v1").replace(/\/$/, "");
const getKey = () => process.env.NILE_API_KEY?.trim() || process.env.NEXT_PUBLIC_NILE_API_KEY?.trim();
function allowed(method: string, path: string[]) {
  const p=path.join("/");
  if(method==="GET") return p==="store"||p==="status"||p==="products"||/^products\/[^/]+$/.test(p)||p==="categories"||/^categories\/[^/]+\/products$/.test(p)||p==="cart"||/^orders\/[^/]+$/.test(p)||p.startsWith("customers/auth/");
  if(method==="POST") return p==="cart/items"||p==="checkout"||p==="upload"||/^checkout\/[^/]+\/payment$/.test(p)||p==="customers/auth/sendOtp"||p==="customers/auth/verifyOtp";
  if(method==="PATCH") return p==="cart/items";
  if(method==="DELETE") return p==="cart"||/^cart\/items\/[^/]+$/.test(p);
  if(method==="PUT") return /^checkout\/[^/]+\/proof$/.test(p);
  return false;
}
async function handler(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const {path}=await context.params;
  if(!allowed(request.method,path)) return NextResponse.json({message:"Unsupported Nile storefront operation."},{status:404});
  const allowedOrigin=process.env.NEXT_PUBLIC_SITE_URL??"http://localhost:3002";
  const requestOrigin=request.headers.get("origin");
  if(requestOrigin&&requestOrigin!==allowedOrigin)return NextResponse.json({message:"This request origin is not allowed."},{status:403});
  const key=getKey();
  if(!key) return NextResponse.json({message:"The Nile storefront is not configured."},{status:503});
  if(path.join("/")!=="status") try {
    const store = await getStore();
    if(!isExpectedStore(store as Record<string,unknown>)) return NextResponse.json({message:"The configured Nile key does not resolve to Vibrant Haley Skincare."},{status:403});
  } catch(error) {
    const message=error instanceof Error?error.message:"Could not verify the Nile store.";
    return NextResponse.json({message},{status:503});
  }
  const url=`${apiBase}/${path.map(encodeURIComponent).join("/")}${new URL(request.url).search}`;
  const headers=new Headers({"x-api-key":key});
  for(const name of ["x-anonymous-cart-id","authorization","idempotency-key"]) { const value=request.headers.get(name); if(value) headers.set(name,value); }
  const isUpload=request.method==="POST"&&path.join("/")==="upload";
  const requestContentType=request.headers.get("content-type");
  if(isUpload&&requestContentType)headers.set("content-type",requestContentType);
  else if(["POST","PATCH","PUT"].includes(request.method))headers.set("content-type","application/json");
  const body=isUpload?await request.arrayBuffer():["POST","PATCH","PUT"].includes(request.method)?await request.text():undefined;
  try {
    const response=await fetch(url,{method:request.method,headers,body,cache:"no-store"});
    const data=await response.text();
    return new NextResponse(data,{status:response.status,headers:{"content-type":response.headers.get("content-type")??"application/json","cache-control":"no-store"}});
  } catch {
    return NextResponse.json({message:"Nile could not be reached. Please try again."},{status:502});
  }
}
export const GET=handler; export const POST=handler; export const PATCH=handler; export const DELETE=handler; export const PUT=handler;
