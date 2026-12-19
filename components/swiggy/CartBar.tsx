"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface CartBarProps {
  itemCount: number;
  href?: string;
}

export function CartBar({ itemCount, href = "/cart" }: CartBarProps) {
  if (itemCount <= 0) return null;

  return (
    <div className="sticky bottom-0 z-30 rounded-t-[22px] bg-white px-3 pt-2.5 pb-3 shadow-[0_-6px_22px_rgba(2,6,12,0.12)]">
      <div className="mb-2 flex items-center gap-2 px-1">
        <span className="h-5 w-5 shrink-0 rounded-full bg-action-green" />
        <div className="leading-tight">
          <p className="text-[11.5px] font-bold text-ink">
            &apos;Free delivery&apos; unlocked with{" "}
            <span className="font-black text-[#e11d48]">one</span>
          </p>
          <p className="text-[10.5px] text-muted">Already applied on cart!</p>
        </div>
      </div>

      <Link
        href={href}
        className="flex h-12 items-center justify-between rounded-[14px] bg-action-green px-4 text-white shadow-sm transition-colors hover:bg-action-green-dark"
      >
        <span className="text-[13.5px] font-extrabold">
          {itemCount} {itemCount === 1 ? "Item" : "Items"} added
        </span>
        <span className="inline-flex items-center gap-0.5 text-[13.5px] font-extrabold">
          View Cart
          <ChevronRight className="h-4 w-4" strokeWidth={2.8} />
        </span>
      </Link>
    </div>
  );
}
