import { getProducts } from "@/lib/nile/catalogue";
import { ProductGrid } from "@/components/product-grid";
import { SearchBox } from "@/components/search-box";
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const loaded=await getProducts().then(products=>({products,error:false})).catch(()=>({products:[],error:true}));
  const result=loaded.products.filter(p=>`${p.name} ${p.description??""}`.toLowerCase().includes(q.toLowerCase()));
  return <main><section className="section"><p className="eyebrow">FIND YOUR NEXT FAVOURITE</p><h2 className="search-title">Search the <em>edit</em></h2><SearchBox initialQuery={q}/>{q&&!loaded.error&&<p className="search-summary">{result.length} results for “{q}”</p>}<ProductGrid products={result} emptyMessage={loaded.error?"The online collection is temporarily unavailable. Please contact us for product enquiries.":q?"No products matched your search. Try another word.":"Search for a product or browse the collection."}/></section></main>;
}
