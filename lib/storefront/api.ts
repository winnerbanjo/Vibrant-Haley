export type NileEnvelope<T>={success?:boolean;message?:string;responseObject:T;statusCode?:number};
export async function storefront<T>(path:string, init:RequestInit={}) {
  const [route,query=""]=path.split("?",2);
  const response=await fetch(`/api/nile/${route}${query?`?${query}`:""}`,{...init,headers:{"content-type":"application/json",...init.headers},cache:"no-store"});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok) {const error=new Error(payload?.message??`Store request failed (${response.status})`);Object.assign(error,{status:response.status,code:payload?.code});throw error;}
  return (payload?.responseObject??payload) as T;
}
