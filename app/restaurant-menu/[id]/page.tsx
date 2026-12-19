"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  MoreVertical,
  Star,
  UserPlus,
  Zap,
} from "lucide-react";
import { CartBar } from "@/components/swiggy/CartBar";
import { CustomizationSheet } from "@/components/swiggy/CustomizationSheet";
import { DishCard } from "@/components/swiggy/DishCard";
import { SearchBar } from "@/components/swiggy/SearchBar";
import { VegMark } from "@/components/swiggy/VegMark";
import {
  THEOBROMA_DISHES,
  getSwiggyRestaurant,
} from "@/data/swiggy/catalog";
import type { SwiggyDish } from "@/data/swiggy/types";
import { getCartTotals, useSwiggyStore } from "@/lib/swiggy-store";

export default function RestaurantMenuPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const restaurant = getSwiggyRestaurant(params.id);

  const [offerIdx, setOfferIdx] = useState(0);
  const [dishQuery, setDishQuery] = useState("");
  const [filterVeg, setFilterVeg] = useState(false);
  const [filterNonVeg, setFilterNonVeg] = useState(false);
  const [filterBolt, setFilterBolt] = useState(false);
  const [customizing, setCustomizing] = useState<SwiggyDish | null>(null);

  const { cart, addToCart, decrementItem } = useSwiggyStore();
  const totals = getCartTotals(cart);

  const offers = restaurant.carouselOffers ?? [
    {
      id: "default-1",
      title: "10% off upto ₹40",
      subtitle: "USE TRYNEW | ABOVE ₹199",
      code: "TRYNEW",
    },
    {
      id: "default-2",
      title: "Flat ₹100 off",
      subtitle: "USE FLAT100 | ABOVE ₹699",
      code: "FLAT100",
    },
  ];
  const currentOffer = offers[offerIdx % offers.length];

  const dishes = useMemo(() => {
    const q = dishQuery.trim().toLowerCase();
    return THEOBROMA_DISHES.map((d) => ({
      ...d,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
    })).filter((d) => {
      if (filterVeg && !d.veg) return false;
      if (filterNonVeg && d.veg) return false;
      if (filterBolt && d.badge !== "10-15min") return false;
      if (q && !d.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [dishQuery, filterVeg, filterNonVeg, filterBolt, restaurant.id, restaurant.name]);

  const handleAdd = (dish: SwiggyDish) => {
    if (dish.customizable && dish.customizable.length > 0) {
      setCustomizing(dish);
      return;
    }
    addToCart(dish);
  };

  return (
    <div className="relative flex h-full flex-col bg-white">
      <div className="flex-1 overflow-y-auto pb-28 no-scrollbar">
        {/* Curved Dark Espresso Header matching screenshot #13 */}
        <header className="rounded-b-[28px] bg-theme-menu px-4 pt-3 pb-4 text-white">
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Back"
              onClick={() => router.back()}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10">
                <UserPlus className="h-4 w-4" />
              </span>
              <MoreVertical className="h-5 w-5 text-white/90" />
            </div>
          </div>

          {/* Floating White Summary Card */}
          <div className="mt-3 rounded-[20px] bg-white p-4 text-ink shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-soft">
                  <span>🥇 {restaurant.award ?? "Best in Town"}</span>
                  {restaurant.isGourmet && (
                    <span className="font-serif text-[13px] italic text-ink border-b-2 border-swiggy-orange leading-none">
                      gourmet
                    </span>
                  )}
                </div>
                <h1 className="mt-1 text-[19px] font-black leading-tight text-ink">
                  {restaurant.name}
                </h1>
                <p className="mt-0.5 flex items-center gap-1 text-[11.5px] font-medium text-muted">
                  <span>{restaurant.deliveryTime}</span>
                  <span>|</span>
                  <span className="inline-flex items-center gap-0.5 text-ink-soft">
                    {restaurant.locality}
                    <ChevronDown className="h-3.5 w-3.5" />
                  </span>
                </p>
              </div>

              <div className="shrink-0 text-right">
                <span className="inline-flex items-center gap-0.5 rounded-full bg-veg px-2 py-0.5 text-[12px] font-extrabold text-white">
                  {restaurant.rating.toFixed(1)}
                  <Star className="h-2.5 w-2.5 fill-white text-white" />
                </span>
                <p className="mt-1 text-[10px] font-semibold text-muted">
                  {restaurant.ratingCount} ratings
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOfferIdx((i) => i + 1)}
              className="mt-3 flex w-full items-center justify-between border-t border-divider pt-3 text-left"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-swiggy-orange text-[12px] font-black text-white">
                  %
                </span>
                <div>
                  <p className="text-[13px] font-extrabold leading-tight text-ink">
                    {currentOffer.title}
                  </p>
                  <p className="text-[10.5px] font-semibold text-muted">
                    {currentOffer.subtitle}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10.5px] font-extrabold text-swiggy-orange">
                  {offerIdx % offers.length + 1}/{offers.length}
                </p>
                <div className="mt-1 flex items-center justify-end gap-1">
                  {offers.map((o, idx) => (
                    <span
                      key={o.id}
                      className={`h-1.5 w-1.5 rounded-full ${
                        idx === offerIdx % offers.length
                          ? "bg-swiggy-orange"
                          : "bg-line"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </button>
          </div>

          <p className="mt-2.5 text-center text-[11px] font-bold text-white/95">
            Free delivery on orders above ₹99{" "}
            <span className="ml-1 rounded-full bg-[#e11d48] px-2 py-[1px] text-[10px] font-black lowercase">
              one
            </span>
          </p>
        </header>

        {/* Search & Dietary Filters */}
        <div className="space-y-3 px-4 pt-3.5">
          <SearchBar
            value={dishQuery}
            onChange={setDishQuery}
            onClear={() => setDishQuery("")}
            placeholder="Search for dishes"
            variant="subtle"
          />

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setFilterVeg((v) => !v);
                setFilterNonVeg(false);
              }}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 transition-colors ${
                filterVeg ? "border-veg bg-mint-soft" : "border-line bg-white"
              }`}
            >
              <VegMark veg size="xs" />
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterNonVeg((v) => !v);
                setFilterVeg(false);
              }}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 transition-colors ${
                filterNonVeg ? "border-nonveg bg-rose-50" : "border-line bg-white"
              }`}
            >
              <VegMark veg={false} size="xs" />
            </button>
            <button
              type="button"
              onClick={() => setFilterBolt((v) => !v)}
              className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-3 text-[11.5px] font-bold ${
                filterBolt
                  ? "border-swiggy-orange bg-swiggy-soft text-ink"
                  : "border-line bg-white text-ink"
              }`}
            >
              <span className="font-black">Bolt</span>
              <Zap className="h-3 w-3 fill-swiggy-orange text-swiggy-orange" />
              <span className="font-semibold text-muted">Food in 10-15 mins</span>
            </button>
          </div>
        </div>

        {/* Recommended 2-Column Dish Grid */}
        <section className="px-4 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-extrabold text-ink">
              Recommended (20)
            </h2>
            <ChevronDown className="h-4.5 w-4.5 text-ink" />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3.5">
            {dishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                variant="menu-grid"
                quantity={cart[dish.id]?.quantity ?? 0}
                onAdd={handleAdd}
                onIncrement={(d) => addToCart(d)}
                onDecrement={decrementItem}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Floating black ITEMS FAB (shifts up when CartBar is shown) */}
      <button
        type="button"
        onClick={() => setDishQuery("")}
        aria-label="Menu items"
        className={`absolute right-4 z-20 flex h-13 w-13 flex-col items-center justify-center rounded-full bg-[#111214] text-white shadow-[0_6px_18px_rgba(2,6,12,0.3)] transition-all ${
          totals.itemCount > 0 ? "bottom-[104px]" : "bottom-5"
        }`}
      >
        <BookOpen className="h-4 w-4" />
        <span className="mt-0.5 text-[8px] font-extrabold tracking-wider">
          ITEMS
        </span>
      </button>

      <CartBar itemCount={totals.itemCount} />

      <CustomizationSheet
        dish={customizing}
        onClose={() => setCustomizing(null)}
        onConfirm={(dish, qty, addonsTotal, addonLabels) => {
          for (let i = 0; i < qty; i++) {
            addToCart(dish, addonsTotal, addonLabels);
          }
        }}
      />
    </div>
  );
}
