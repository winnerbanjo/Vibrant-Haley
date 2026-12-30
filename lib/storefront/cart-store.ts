"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { storefront } from "./api";

export type CartItem = { id?: number; productId: string; variantID?: string | null; quantity: number; price: number; product?: { uuid?: string; name?: string; imageUrl?: string; images?: string[] }; variant?: { name?: string } | null };
type CartData = { cartId: string; items: CartItem[]; total: number };
type State = { cartId: string | null; items: CartItem[]; total: number; busy: boolean; error: string | null; refresh: () => Promise<void>; add: (id: string, quantity?: number, variantId?: string) => Promise<void>; setQuantity: (id: string, quantity: number, variantId?: string) => Promise<void>; remove: (id: string, variantId?: string) => Promise<void>; clear: () => Promise<void> };
const itemHeaders = (cartId: string | null): Record<string,string> => cartId ? { "x-anonymous-cart-id": cartId } : {};
export const useCart = create<State>()(persist((set, get) => ({
  cartId: null, items: [], total: 0, busy: false, error: null,
  refresh: async () => { set({ busy: true, error: null }); try { const data = await storefront<CartData>("cart", { headers: itemHeaders(get().cartId) }); set({ cartId: data.cartId, items: data.items ?? [], total: Number(data.total ?? 0), busy: false }); } catch (e) { set({ busy: false, error: e instanceof Error ? e.message : "Could not retrieve the shopping bag." }); } },
  add: async (productId, quantity = 1, variantId) => { if(get().busy)return;const current = get().cartId; set({ busy: true, error: null }); try { await storefront("cart/items", { method: "POST", headers: itemHeaders(current), body: JSON.stringify({ productId, quantity, isVariant: Boolean(variantId), ...(variantId ? { variantId } : {}) }) }); await get().refresh(); } catch (e) { set({ busy: false, error: e instanceof Error ? e.message : "Could not add this item." }); throw e; } },
  setQuantity: async (productId, quantity, variantId) => { const id = get().cartId; if (!id) return; set({ busy: true, error: null }); try { await storefront("cart/items", { method: "PATCH", headers: itemHeaders(id), body: JSON.stringify({ productId, quantity, isVariant: Boolean(variantId), ...(variantId ? { variantId } : {}) }) }); await get().refresh(); } catch (e) { set({ busy: false, error: e instanceof Error ? e.message : "Could not update quantity." }); } },
  remove: async (productId, variantId) => { const id = get().cartId; if (!id) return; set({ busy: true, error: null }); try { const query = variantId ? `?variantId=${encodeURIComponent(variantId)}` : ""; await storefront(`cart/items/${encodeURIComponent(productId)}${query}`, { method: "DELETE", headers: itemHeaders(id) }); await get().refresh(); } catch (e) { set({ busy: false, error: e instanceof Error ? e.message : "Could not remove the item." }); } },
  clear: async () => { const id = get().cartId; if (!id) return; set({ busy: true, error: null }); try { await storefront("cart", { method: "DELETE", headers: itemHeaders(id) }); await get().refresh(); } catch (e) { set({ busy: false, error: e instanceof Error ? e.message : "Could not clear the bag." }); } },
}), { name: "vibrant-haley-nile-cart-v1", storage: createJSONStorage(() => localStorage), partialize: (state) => ({ cartId: state.cartId, items: state.items, total: state.total }) as State }));
