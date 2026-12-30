const baseUrl = process.env.NEXT_PUBLIC_NILE_API_URL ?? "https://api.nile.ng/storefront/v1";
const apiKey = process.env.NILE_API_KEY?.trim() || process.env.NEXT_PUBLIC_NILE_API_KEY?.trim();

export class NileError extends Error {
  constructor(message: string, public status?: number) { super(message); this.name = "NileError"; }
}

export async function nile<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!apiKey) throw new NileError("Nile API key is not configured.");
  const revalidate = path === "/status" ? undefined : 30;
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { "content-type": "application/json", "x-api-key": apiKey, ...init.headers },
    ...(revalidate ? { next: { revalidate, ...(init.next as object ?? {}) } } : { cache: "no-store" }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.message ?? payload?.error ?? `Nile request failed (${response.status})`;
    throw new NileError(String(message), response.status);
  }
  return (payload?.responseObject ?? payload) as T;
}
