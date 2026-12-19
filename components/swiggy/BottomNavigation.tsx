"use client";

import Link from "next/link";
import { Gift, Heart, RotateCcw, UtensilsCrossed, Zap } from "lucide-react";
import type { FoodSubTabId } from "@/data/swiggy/types";

interface BottomNavigationProps {
  active?: "food" | "bolt" | "eatright" | "reorder";
  onSelectSubTab?: (tab: FoodSubTabId) => void;
}

export function BottomNavigation({
  active = "food",
  onSelectSubTab,
}: BottomNavigationProps) {
  const items: Array<{
    id: "food" | "bolt" | "eatright" | "reorder";
    label: string;
    icon: typeof UtensilsCrossed;
    subTab?: FoodSubTabId;
    href?: string;
  }> = [
    { id: "food", label: "Food", icon: UtensilsCrossed, subTab: "all" },
    { id: "bolt", label: "Bolt", icon: Zap, subTab: "bolt" },
    { id: "eatright", label: "EatRight", icon: Heart, subTab: "eatright" },
    { id: "reorder", label: "Reorder", icon: RotateCcw, href: "/restaurant-menu/theobroma" },
  ];

  return (
    <nav
      aria-label="Swiggy bottom navigation"
      className="sticky bottom-0 z-30 flex h-[60px] shrink-0 items-center justify-between border-t border-divider bg-white px-3 shadow-[0_-4px_14px_rgba(2,6,12,0.06)]"
    >
      <div className="grid flex-1 grid-cols-4 gap-0.5">
        {items.map((item) => {
          const isActive = active === item.id;
          const Icon = item.icon;
          const inner = (
            <div className="flex flex-col items-center justify-center gap-0.5 py-1">
              <Icon
                className={`h-[19px] w-[19px] ${
                  isActive ? "text-swiggy-orange" : "text-muted"
                }`}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span
                className={`text-[10px] leading-none ${
                  isActive
                    ? "font-extrabold text-swiggy-orange"
                    : "font-semibold text-muted"
                }`}
              >
                {item.label}
              </span>
            </div>
          );

          if (item.href) {
            return (
              <Link key={item.id} href={item.href}>
                {inner}
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => item.subTab && onSelectSubTab?.(item.subTab)}
              className="w-full"
            >
              {inner}
            </button>
          );
        })}
      </div>

      {/* Distinct crimson Scan Red promo tile from Swiggy screenshots */}
      <Link
        href="/collection/under-299"
        aria-label="Scan Red offers"
        className="ml-2 flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-[12px] bg-gradient-to-br from-[#7f1d1d] to-[#450a0a] text-white shadow-sm"
      >
        <Gift className="h-4.5 w-4.5 text-[#fca5a5]" />
        <span className="mt-0.5 text-[7px] font-black leading-none tracking-wider text-white/90">
          OFFERS
        </span>
      </Link>
    </nav>
  );
}
