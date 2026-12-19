"use client";

import { ChevronDown, SlidersHorizontal, Zap } from "lucide-react";

interface FilterChipBarProps {
  chips: Array<{
    id: string;
    label: string;
    icon?: "filter" | "bolt" | "chevron";
    active?: boolean;
  }>;
  onToggle?: (id: string) => void;
}

export function FilterChipBar({ chips, onToggle }: FilterChipBarProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={() => onToggle?.(chip.id)}
          className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-3 text-[12px] font-semibold transition-colors ${
            chip.active
              ? "border-ink bg-[#f2f3f5] text-ink"
              : "border-line bg-white text-ink-soft hover:bg-surface"
          }`}
        >
          {chip.icon === "bolt" && (
            <Zap className="h-3 w-3 fill-swiggy-orange text-swiggy-orange" />
          )}
          <span>{chip.label}</span>
          {chip.icon === "filter" && <SlidersHorizontal className="h-3 w-3 text-muted" />}
          {chip.icon === "chevron" && <ChevronDown className="h-3.5 w-3.5 text-muted" />}
        </button>
      ))}
    </div>
  );
}
