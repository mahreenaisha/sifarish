"use client";

import type { ReactNode } from "react";

export interface SegmentItem {
  id: string;
  label: ReactNode;
}

interface SegmentedToggleProps {
  items: SegmentItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: "light" | "dark";
}

export function SegmentedToggle({
  items,
  activeId,
  onChange,
  variant = "light",
}: SegmentedToggleProps) {
  const isDark = variant === "dark";

  return (
    <div
      className={`flex items-center rounded-full p-1 ${
        isDark ? "bg-[#f2f3f5]" : "bg-[#f2f3f5]"
      }`}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`flex flex-1 items-center justify-center gap-1 rounded-full py-2 text-[11.5px] font-extrabold transition-all ${
              active
                ? isDark
                  ? "bg-ink text-white shadow-sm"
                  : "bg-white text-ink shadow-[0_2px_8px_rgba(2,6,12,0.08)]"
                : "text-muted hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
