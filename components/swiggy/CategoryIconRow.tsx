"use client";

import Link from "next/link";
import type { CategoryPlate } from "@/data/swiggy/types";
import { MockImage } from "./MockImage";

interface CategoryIconRowProps {
  title?: string;
  items: CategoryPlate[];
  onItemClick?: (item: CategoryPlate) => void;
}

export function CategoryIconRow({
  title = "What's on your mind?",
  items,
  onItemClick,
}: CategoryIconRowProps) {
  return (
    <section className="space-y-2.5">
      {title && (
        <h2 className="px-4 text-[16px] font-extrabold tracking-tight text-ink">
          {title}
        </h2>
      )}
      <div className="flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
        {items.map((item) => {
          const content = (
            <div className="flex w-[62px] shrink-0 flex-col items-center gap-1.5">
              {item.isUnder250 ? (
                <div className="flex h-[56px] w-[58px] flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#5b21b6] via-[#7e22ce] to-[#ec4899] text-white shadow-sm">
                  <span className="rounded bg-white/20 px-1 text-[8px] font-extrabold uppercase tracking-wider">
                    under
                  </span>
                  <span className="text-[16px] font-black leading-none tracking-tight">
                    ₹250
                  </span>
                </div>
              ) : (
                <div className="h-[58px] w-[58px] overflow-hidden rounded-full bg-[#6d4c41] p-[2px] shadow-[0_3px_8px_rgba(2,6,12,0.14)]">
                  <div className="h-full w-full overflow-hidden rounded-full bg-white">
                    <MockImage
                      src={item.imageUrl}
                      alt={item.label}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              )}
              <span className="text-center text-[11px] font-semibold leading-tight text-ink-soft">
                {item.label}
              </span>
            </div>
          );

          if (item.href) {
            return (
              <Link key={item.id} href={item.href} className="shrink-0">
                {content}
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onItemClick?.(item)}
              className="shrink-0 text-left"
            >
              {content}
            </button>
          );
        })}
      </div>
    </section>
  );
}
