"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, X } from "lucide-react";
import type { Restaurant } from "@/lib/types";

interface OrderSheetProps {
  restaurant: Restaurant | null;
  onClose: () => void;
}

export function OrderSheet({ restaurant, onClose }: OrderSheetProps) {
  return (
    <AnimatePresence>
      {restaurant && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="relative z-10 w-full max-w-[390px] rounded-t-3xl bg-white p-5 shadow-2xl md:rounded-3xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-swiggy-soft text-swiggy">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-swiggy">
                    Swiggy Food · Simulated
                  </span>
                  <h3 className="text-base font-bold text-ink">{restaurant.name}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-full p-1.5 text-muted hover:bg-surface hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              Delivery ordering hands off to Swiggy Food in the live app. For this prototype,
              table bookings use the live Swiggy Dineout MCP flow.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full rounded-xl bg-ink py-3 text-sm font-bold text-white"
            >
              Got it
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
