import { describe, expect, it } from "vitest";
import { isExpectedStore, normalizeProduct } from "../lib/nile/catalogue";

describe("Nile catalogue normalization", () => {
  it("preserves product identity, prices, images, category, and variant attributes", () => {
    const result = normalizeProduct({
      uuid: "product-1",
      name: "Tiam B3 Source",
      description: "A serum",
      price: 18000,
      discountedPrice: 16500,
      imageUrls: ["https://cdn.example/serum-front.jpg", "https://cdn.example/serum-back.jpg"],
      category: { name: "Serums" },
      productVariants: [{
        uuid: "variant-1",
        quantity: 4,
        attributes: [{ productAttribute: { name: "Size" }, attribute: { name: "40ml" } }],
      }],
    });

    expect(result).toMatchObject({
      id: "product-1",
      name: "Tiam B3 Source",
      price: 16500,
      compareAtPrice: 18000,
      category: "Serums",
      image: "https://cdn.example/serum-front.jpg",
      images: ["https://cdn.example/serum-front.jpg", "https://cdn.example/serum-back.jpg"],
      variants: [{ id: "variant-1", name: "Size: 40ml", available: true }],
    });
  });

  it("marks unavailable inventory and excludes products without identity", () => {
    expect(normalizeProduct({ uuid: "soap", name: "Soap", stock: 0 }).available).toBe(false);
    expect(normalizeProduct({ uuid: "serum", name: "Serum", inStock: false, productStatus: "AVAILABLE" }).available).toBe(false);
    expect(normalizeProduct({ name: "Missing UUID" }).id).toBe("");
  });
});

describe("merchant identity guard", () => {
  it("accepts the configured merchant domain and rejects another store", () => {
    expect(isExpectedStore({ storeUrl: "https://vibranthaleyskincare.com" })).toBe(true);
    expect(isExpectedStore({ storeUrl: "https://another-store.example" })).toBe(false);
  });
});
