"use client";

import {
  ChefHat,
  Heart,
  LayoutGrid,
  PartyPopper,
  Percent,
  Soup,
  Users,
  Zap,
} from "lucide-react";
import type { FoodSubTabId } from "@/data/swiggy/types";

export interface SubTabConfig {
  id: FoodSubTabId;
  label: string;
  icon: typeof LayoutGrid;
}

export const FOOD_SUB_TABS: SubTabConfig[] = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "gourmet", label: "Gourmet", icon: ChefHat },
  { id: "offers", label: "Offers", icon: Percent },
  { id: "sifarish", label: "Sifarish", icon: Users },
  { id: "party", label: "Party", icon: PartyPopper },
  { id: "bolt", label: "Bolt", icon: Zap },
  { id: "eatright", label: "EatRight", icon: Heart },
  { id: "under299", label: "Under ₹299", icon: Soup },
];

interface SubTabBarProps {
  active: FoodSubTabId;
  variant: "dark" | "light";
  compact?: boolean;
  onChange: (id: FoodSubTabId) => void;
}

export function SubTabBar({
  active,
  variant,
  compact = false,
  onChange,
}: SubTabBarProps) {
  const isLight = variant === "light";

  return (
    <div
      className={`flex items-center gap-1 overflow-x-auto px-2 no-scrollbar ${
        isLight
          ? "border-b border-divider bg-white shadow-[0_2px_8px_rgba(2,6,12,0.04)]"
          : "bg-transparent"
      }`}
    >
      {FOOD_SUB_TABS.map((tab) => {
        const isActive = tab.id === active;
        const isSifarish = tab.id === "sifarish";
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            data-sifarish-entry={isSifarish ? "true" : undefined}
            onClick={() => onChange(tab.id)}
            className={`relative flex shrink-0 flex-col items-center justify-center px-2.5 transition-colors ${
              compact ? "py-2.5" : "pt-2 pb-2"
            }`}
          >
            {isSifarish && !isActive && (
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#fde047] shadow-[0_0_6px_rgba(253,224,71,0.9)]" />
            )}
            {!compact && (
              <Icon
                className={`mb-1 h-[17px] w-[17px] ${
                  isLight
                    ? isActive
                      ? "text-swiggy-orange"
                      : "text-muted"
                    : isActive
                      ? "text-white"
                      : "text-white/75"
                }`}
                strokeWidth={isActive ? 2.4 : 2}
              />
            )}
            <span
              className={`whitespace-nowrap text-[11px] leading-none ${
                isLight
                  ? isActive
                    ? "font-extrabold text-swiggy-orange"
                    : "font-semibold text-muted"
                  : isActive
                    ? "font-extrabold text-white"
                    : "font-semibold text-white/80"
              }`}
            >
              {tab.label}
            </span>
            {isActive && (
              <span
                className={`absolute inset-x-1.5 bottom-0 h-[3px] rounded-t-full ${
                  isLight ? "bg-swiggy-orange" : "bg-white"
                }`}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
