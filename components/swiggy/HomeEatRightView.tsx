"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  DIET_CARDS,
  EATRIGHT_CATEGORY_PLATES,
  EATRIGHT_DISHES,
  SWIGGY_RESTAURANTS,
} from "@/data/swiggy/catalog";
import { useSwiggyStore } from "@/lib/swiggy-store";
import { CategoryIconRow } from "./CategoryIconRow";
import { DishCard } from "./DishCard";
import { FilterChipBar } from "./FilterChipBar";
import { MockImage } from "./MockImage";
import { SwiggyRestaurantCard } from "./RestaurantCard";

interface HomeEatRightViewProps {
  vegOnly: boolean;
}

export function HomeEatRightView({ vegOnly }: HomeEatRightViewProps) {
  const { cart, addToCart, decrementItem } = useSwiggyStore();

  const dishes = vegOnly ? EATRIGHT_DISHES.filter((d) => d.veg) : EATRIGHT_DISHES;
  const exploreList = (vegOnly
    ? SWIGGY_RESTAURANTS.filter((r) => r.pureVeg)
    : [SWIGGY_RESTAURANTS[8], SWIGGY_RESTAURANTS[9], SWIGGY_RESTAURANTS[10]]);

  return (
    <div className="space-y-5 bg-white pb-6 pt-4">
      {/* High Protein Low Cal Dishes */}
      <section className="space-y-2.5">
        <h2 className="px-4 text-[16px] font-extrabold text-ink">
          High Protein Low Cal Dishes
        </h2>
        <div className="flex gap-3 overflow-x-auto px-4 no-scrollbar">
          {dishes.map((dish) => (
            <DishCard
              key={dish.id}
              dish={dish}
              variant="eatright-row"
              quantity={cart[dish.id]?.quantity ?? 0}
              onAdd={(d) => addToCart(d)}
              onIncrement={(d) => addToCart(d)}
              onDecrement={decrementItem}
            />
          ))}
        </div>
      </section>

      <CategoryIconRow items={EATRIGHT_CATEGORY_PLATES} />

      {/* Protein Chai green banner */}
      <div className="px-4">
        <Link
          href="/search?q=Chaayos"
          className="flex items-center justify-between rounded-[18px] bg-gradient-to-r from-[#0e6f56] to-[#1e8a6b] px-4 py-3 text-white"
        >
          <div className="pr-2">
            <p className="text-[12.5px] font-bold leading-snug">
              Relish Protein Chai Combos from <span className="font-black">Chaayos</span>
            </p>
            <span className="mt-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0e6f56]">
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.8} />
            </span>
          </div>
          <span className="text-[30px]">🫖</span>
        </Link>
      </div>

      {/* For every diet & lifestyle */}
      <section className="space-y-2.5">
        <h2 className="px-4 text-[16px] font-extrabold text-ink">
          For every diet &amp; lifestyle
        </h2>
        <div className="flex gap-2.5 overflow-x-auto px-4 no-scrollbar">
          {DIET_CARDS.map((card) => (
            <div
              key={card.id}
              className="relative flex h-[112px] w-[90px] shrink-0 flex-col items-center justify-between overflow-hidden rounded-[16px] border border-line bg-surface pt-2.5 text-center"
            >
              {card.badge && (
                <span className="absolute top-1 rounded bg-swiggy-orange px-1.5 py-[1px] text-[7.5px] font-black text-white">
                  {card.badge}
                </span>
              )}
              <div className={card.badge ? "mt-2 px-1" : "px-1"}>
                <p className="text-[10.5px] font-black leading-[1.05] text-ink">
                  {card.label}
                </p>
                <p
                  style={{ color: card.accent }}
                  className="mt-0.5 text-[8.5px] font-extrabold"
                >
                  {card.sub}
                </p>
              </div>
              <div className="h-12 w-full overflow-hidden">
                <MockImage src={card.imageUrl} alt={card.label} />
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-center">
          <div className="h-1 w-14 overflow-hidden rounded-full bg-line">
            <div className="h-full w-1/2 rounded-full bg-swiggy-orange" />
          </div>
        </div>
      </section>

      <FilterChipBar
        chips={[
          { id: "filter", label: "Filter", icon: "filter" },
          { id: "sort", label: "Sort by", icon: "chevron" },
          { id: "bolt", label: "Food in 10 mins", icon: "bolt" },
          { id: "veg", label: "Veg", active: vegOnly },
        ]}
      />

      <section className="space-y-3.5 px-4">
        <h2 className="text-[15.5px] font-extrabold text-ink">
          434 restaurants to explore
        </h2>
        <div className="space-y-4">
          {exploreList.map((r) => (
            <SwiggyRestaurantCard
              key={`er-${r.id}`}
              restaurant={r}
              variant="full-vertical"
            />
          ))}
        </div>
      </section>
    </div>
  );
}
