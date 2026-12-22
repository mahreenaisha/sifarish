"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Search } from "lucide-react";
import { CartBar } from "@/components/swiggy/CartBar";
import { CategoryIconRow } from "@/components/swiggy/CategoryIconRow";
import { DishCard } from "@/components/swiggy/DishCard";
import { FilterChipBar } from "@/components/swiggy/FilterChipBar";
import { useNonSifarishGuard } from "@/components/swiggy/SifarishDemoPrompt";
import {
  MEALS_CATEGORY_PLATES,
  UNDER_299_CHAAT,
  UNDER_299_GRID,
} from "@/data/swiggy/catalog";
import { getCartTotals, useSwiggyStore } from "@/lib/swiggy-store";

export default function Under299Page() {
  const router = useRouter();
  const guardNonSifarish = useNonSifarishGuard();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [vegFilter, setVegFilter] = useState(false);

  const { cart, addToCart, decrementItem } = useSwiggyStore();
  const totals = getCartTotals(cart);

  const chaat = vegFilter ? UNDER_299_CHAAT.filter((d) => d.veg) : UNDER_299_CHAAT;
  const grid = vegFilter ? UNDER_299_GRID.filter((d) => d.veg) : UNDER_299_GRID;

  return (
    <div
      onClickCapture={guardNonSifarish}
      className="relative flex h-full flex-col bg-white"
    >
      {/* Sticky white header when scrolled (matches screenshot #12) */}
      {scrolled && (
        <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between border-b border-divider bg-white px-3.5 py-2.5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-sifarish-entry="true"
              aria-label="Back"
              onClick={() => router.push("/")}
              className="flex h-8 w-8 items-center justify-center rounded-full text-ink"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-[15.5px] font-extrabold text-ink">
              Meals under ₹299
            </h1>
          </div>
          <Link
            href="/search?q=Meals"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink"
          >
            <Search className="h-4 w-4" />
          </Link>
        </div>
      )}

      <div
        ref={scrollRef}
        onScroll={() => setScrolled((scrollRef.current?.scrollTop ?? 0) > 120)}
        className="flex-1 overflow-y-auto no-scrollbar"
      >
        {/* Purple halftone hero (matches screenshot #11) */}
        <header className="bg-halftone-purple px-4 pt-3 pb-5 text-white">
          <div className="flex items-center justify-between">
            <button
              type="button"
              data-sifarish-entry="true"
              aria-label="Back"
              onClick={() => router.push("/")}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
            <Link
              href="/search?q=Meals"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white"
            >
              <Search className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[18px] font-black leading-none text-[#fde047]">
                  meals
                  <br />
                  under
                </span>
                <span className="text-[36px] font-black leading-none tracking-tight text-[#fde047]">
                  ₹299
                </span>
              </div>
              <div className="mt-2.5 space-y-1 text-[10.5px] font-semibold text-white/95">
                <p className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#fde047]" />
                  Big meals, Bigger savings
                </p>
                <p className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#fde047]" />
                  Price inclusive all fees &amp; taxes
                </p>
              </div>
            </div>
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white/15 text-[46px] shadow-inner">
              🥟
            </div>
          </div>
        </header>

        <div className="space-y-5 bg-white pt-4 pb-8">
          <CategoryIconRow items={MEALS_CATEGORY_PLATES} />

          {/* Chaat & Street Favs horizontal carousel */}
          <section className="space-y-2.5">
            <h2 className="px-4 text-[16px] font-extrabold text-ink">
              Chaat &amp; Street Favs
            </h2>
            <div className="flex gap-3 overflow-x-auto px-4 no-scrollbar">
              {chaat.map((dish) => (
                <div key={dish.id} className="w-[148px] shrink-0">
                  <DishCard
                    dish={dish}
                    variant="meals-grid"
                    quantity={cart[dish.id]?.quantity ?? 0}
                    onAdd={(d) => addToCart(d)}
                    onIncrement={(d) => addToCart(d)}
                    onDecrement={decrementItem}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Meals to explore 2-column grid */}
          <section className="space-y-3">
            <h2 className="px-4 text-[16px] font-extrabold text-ink">
              Meals to explore
            </h2>
            <FilterChipBar
              chips={[
                { id: "filter", label: "Filter", icon: "filter" },
                { id: "sort", label: "Sort by", icon: "chevron" },
                { id: "veg", label: "Veg/Non-veg", active: vegFilter },
                { id: "best", label: "Bestseller" },
              ]}
              onToggle={(id) => {
                if (id === "veg") setVegFilter((v) => !v);
              }}
            />

            <div className="grid grid-cols-2 gap-3.5 px-4 pt-1">
              {grid.map((dish) => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  variant="meals-grid"
                  quantity={cart[dish.id]?.quantity ?? 0}
                  onAdd={(d) => addToCart(d)}
                  onIncrement={(d) => addToCart(d)}
                  onDecrement={decrementItem}
                />
              ))}
            </div>
          </section>
        </div>
      </div>

      <CartBar itemCount={totals.itemCount} />
    </div>
  );
}
