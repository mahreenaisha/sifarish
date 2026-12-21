"use client";

import type { VerticalTabId } from "@/data/swiggy/types";

interface VerticalSwitcherProps {
  active: VerticalTabId;
  themeTint: string;
  onSelect?: (id: VerticalTabId) => void;
}

const VERTICALS: Array<{
  id: VerticalTabId;
  label: string;
  emoji: string;
  badge?: string;
}> = [
  { id: "food", label: "Food", emoji: "🍔" },
  { id: "instamart", label: "Instamart", emoji: "🧺", badge: "6 mins" },
  { id: "dineout", label: "Dineout", emoji: "🍽️" },
  { id: "scenes", label: "Scenes", emoji: "🪩" },
];

export function VerticalSwitcher({
  active,
  themeTint,
  onSelect,
}: VerticalSwitcherProps) {
  return (
    <div className="grid grid-cols-4 items-end gap-1.5 px-2.5 pt-1">
      {VERTICALS.map((v) => {
        const isActive = v.id === active;
        return (
          <button
            key={v.id}
            type="button"
            data-demo-label={v.label}
            onClick={() => onSelect?.(v.id)}
            style={isActive ? { background: themeTint } : undefined}
            className={`relative flex flex-col items-center justify-end rounded-t-[18px] px-1 pt-2 pb-1.5 transition-colors ${
              isActive
                ? "text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                : "bg-white/10 text-white/80 hover:bg-white/15"
            }`}
          >
            <div className="relative flex h-8 w-8 items-center justify-center text-[22px] leading-none drop-shadow-sm">
              <span aria-hidden="true">{v.emoji}</span>
              {v.badge && (
                <span className="absolute -bottom-1 rounded-[4px] bg-[#1465f0] px-1 py-[1px] text-[8.5px] font-extrabold leading-none text-white shadow-sm whitespace-nowrap">
                  {v.badge}
                </span>
              )}
            </div>
            <span
              className={`mt-1 text-[10.5px] leading-none ${
                isActive ? "font-extrabold text-white" : "font-semibold text-white/85"
              }`}
            >
              {v.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
