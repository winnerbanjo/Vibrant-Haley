import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET, POST } from "../app/api/nile/[...path]/route";

describe("Nile proxy integration", () => {
  beforeEach(() => {
    vi.stubEnv("NILE_API_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_NILE_API_KEY", "");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("returns a clear unavailable response when the local key is absent", async () => {
    const request = new NextRequest("http://localhost:3002/api/nile/store");
    const response = await GET(request, { params: Promise.resolve({ path: ["store"] }) });
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ message: "The Nile storefront is not configured." });
  });

  it("rejects operations outside the allowlist", async () => {
    const request = new NextRequest("http://localhost:3002/api/nile/unknown");
    const response = await GET(request, { params: Promise.resolve({ path: ["unknown"] }) });
    expect(response.status).toBe(404);
  });

  it("allows the receipt upload route through the storefront allowlist", async () => {
    const request = new NextRequest("http://localhost:3002/api/nile/upload", { method: "POST" });
    const response = await POST(request, { params: Promise.resolve({ path: ["upload"] }) });
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ message: "The Nile storefront is not configured." });
  });
});
