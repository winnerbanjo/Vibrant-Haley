"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
type Wishlist = { ids: string[]; toggle: (id: string) => void; remove: (id: string) => void; has: (id: string) => boolean };
export const useWishlist = create<Wishlist>()(persist((set, get) => ({ ids: [], toggle: (id) => set(s => ({ ids: s.ids.includes(id) ? s.ids.filter(x => x !== id) : [...s.ids, id] })), remove: (id) => set(s => ({ ids: s.ids.filter(x => x !== id) })), has: (id) => get().ids.includes(id) }), { name: "vibrant-haley-wishlist-v1", storage: createJSONStorage(() => localStorage), partialize: s => ({ ids: s.ids }) as Wishlist }));
