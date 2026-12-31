export type NileEnvelope<T>={success?:boolean;message?:string;responseObject:T;statusCode?:number};
export async function storefront<T>(path:string, init:RequestInit={}) {
  const [route,query=""]=path.split("?",2);
  const inBrowser=typeof window!=="undefined";
  const apiKey=process.env.NEXT_PUBLIC_NILE_API_KEY?.trim();
  const url=inBrowser?`${process.env.NEXT_PUBLIC_NILE_API_URL??"https://api.nile.ng/storefront/v1"}/${route}${query?`?${query}`:""}`:`/api/nile/${route}${query?`?${query}`:""}`;
  const response=await fetch(url,{...init,headers:{"content-type":"application/json",...(inBrowser&&apiKey?{"x-api-key":apiKey}:{}),...init.headers},cache:"no-store"});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok) {const error=new Error(payload?.message??`Store request failed (${response.status})`);Object.assign(error,{status:response.status,code:payload?.code});throw error;}
  return (payload?.responseObject??payload) as T;
}
