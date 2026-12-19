"use client";

import { create } from "zustand";
import { SAVED_ADDRESSES } from "@/data/swiggy/catalog";
import type { FoodSubTabId, SavedAddress, SwiggyDish } from "@/data/swiggy/types";

export interface CartEntry {
  dish: SwiggyDish;
  quantity: number;
  addonsTotal: number;
  addonLabels: string[];
}

interface SwiggyUiState {
  activeSubTab: FoodSubTabId;
  vegOnly: boolean;
  cashbackDismissed: boolean;
  selectedAddress: SavedAddress | null;
  deliveryType: "bolt" | "eco";
  billExpanded: boolean;
  selectedPayment: string;
  cart: Record<string, CartEntry>;

  setActiveSubTab: (tab: FoodSubTabId) => void;
  toggleVegOnly: () => void;
  setVegOnly: (v: boolean) => void;
  dismissCashback: () => void;
  selectAddress: (address: SavedAddress | null) => void;
  selectDefaultAddress: () => void;
  setDeliveryType: (type: "bolt" | "eco") => void;
  toggleBillExpanded: () => void;
  setSelectedPayment: (id: string) => void;
  addToCart: (dish: SwiggyDish, addonsTotal?: number, addonLabels?: string[]) => void;
  decrementItem: (dishId: string) => void;
  clearCart: () => void;
}

export const useSwiggyStore = create<SwiggyUiState>((set) => ({
  activeSubTab: "all",
  vegOnly: false,
  cashbackDismissed: false,
  selectedAddress: null,
  deliveryType: "bolt",
  billExpanded: false,
  selectedPayment: "gpay",
  cart: {},

  setActiveSubTab: (activeSubTab) => set({ activeSubTab }),
  toggleVegOnly: () => set((s) => ({ vegOnly: !s.vegOnly })),
  setVegOnly: (vegOnly) => set({ vegOnly }),
  dismissCashback: () => set({ cashbackDismissed: true }),
  selectAddress: (selectedAddress) => set({ selectedAddress }),
  selectDefaultAddress: () => set({ selectedAddress: SAVED_ADDRESSES[0] }),
  setDeliveryType: (deliveryType) => set({ deliveryType }),
  toggleBillExpanded: () => set((s) => ({ billExpanded: !s.billExpanded })),
  setSelectedPayment: (selectedPayment) => set({ selectedPayment }),

  addToCart: (dish, addonsTotal = 0, addonLabels = []) =>
    set((s) => {
      const existing = s.cart[dish.id];
      const nextQty = existing ? existing.quantity + 1 : 1;
      return {
        cart: {
          ...s.cart,
          [dish.id]: {
            dish,
            quantity: nextQty,
            addonsTotal: existing && addonLabels.length === 0 ? existing.addonsTotal : addonsTotal,
            addonLabels: existing && addonLabels.length === 0 ? existing.addonLabels : addonLabels,
          },
        },
      };
    }),

  decrementItem: (dishId) =>
    set((s) => {
      const existing = s.cart[dishId];
      if (!existing) return s;
      if (existing.quantity <= 1) {
        const rest = { ...s.cart };
        delete rest[dishId];
        return { cart: rest };
      }
      return {
        cart: {
          ...s.cart,
          [dishId]: { ...existing, quantity: existing.quantity - 1 },
        },
      };
    }),

  clearCart: () => set({ cart: {} }),
}));

export function getCartTotals(cart: Record<string, CartEntry>) {
  const entries = Object.values(cart);
  const itemCount = entries.reduce((sum, e) => sum + e.quantity, 0);
  const itemTotal = entries.reduce(
    (sum, e) => sum + (e.dish.price + e.addonsTotal) * e.quantity,
    0
  );
  const deliveryFee = 58;
  const gst = itemCount > 0 ? Number((itemTotal * 0.18 + 24.13).toFixed(2)) : 0;
  const toPay = itemCount > 0 ? Math.round(itemTotal + gst) : 0;
  const originalTotal = toPay + (itemCount > 0 ? deliveryFee : 0);
  const restaurant = entries[0]?.dish ?? null;
  return {
    entries,
    itemCount,
    itemTotal,
    deliveryFee,
    gst,
    toPay,
    originalTotal,
    savings: itemCount > 0 ? deliveryFee : 0,
    restaurantName: restaurant?.restaurantName ?? "Theobroma",
    restaurantId: restaurant?.restaurantId ?? "theobroma",
  };
}
