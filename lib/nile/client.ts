const baseUrl = process.env.NEXT_PUBLIC_NILE_API_URL ?? "https://api.nile.ng/storefront/v1";
const serverKey = process.env.NILE_API_KEY?.trim();
const browserKey = process.env.NEXT_PUBLIC_NILE_API_KEY?.trim();

export class NileError extends Error {
  constructor(message: string, public status?: number) { super(message); this.name = "NileError"; }
}

export async function nile<T>(path: string, init: RequestInit = {}): Promise<T> {
  const inBrowser = typeof window !== "undefined";
  const apiKey = inBrowser ? browserKey : serverKey || browserKey;
  if (!apiKey) throw new NileError("Nile API key is not configured.");
  const url = inBrowser ? `${baseUrl}${path}` : `/api/nile${path}`;
  const revalidate = path === "/status" ? undefined : 30;
  const response = await fetch(url, {
    ...init,
    headers: { "content-type": "application/json", ...(inBrowser ? { "x-api-key": apiKey } : {}), ...init.headers },
    ...(inBrowser ? { cache: "no-store" as RequestCache } : revalidate ? { next: { revalidate, ...(init.next as object ?? {}) } } : { cache: "no-store" }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.message ?? payload?.error ?? `Nile request failed (${response.status})`;
    throw new NileError(String(message), response.status);
  }
  return (payload?.responseObject ?? payload) as T;
}
