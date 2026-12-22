"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ChevronDown, Search, Star, Zap } from "lucide-react";
import { CartBar } from "@/components/swiggy/CartBar";
import { DishCard } from "@/components/swiggy/DishCard";
import { MockImage } from "@/components/swiggy/MockImage";
import { SwiggyRestaurantCard } from "@/components/swiggy/RestaurantCard";
import { SearchBar, VegToggle } from "@/components/swiggy/SearchBar";
import { useNonSifarishGuard } from "@/components/swiggy/SifarishDemoPrompt";
import {
  BAKINGO_SEARCH_DISHES,
  SWIGGY_RESTAURANTS,
  getAllMockDishes,
} from "@/data/swiggy/catalog";
import { getCartTotals, useSwiggyStore } from "@/lib/swiggy-store";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const guardNonSifarish = useNonSifarishGuard();
  const initialQuery = searchParams.get("q") ?? "Cake";

  const [query, setQuery] = useState(initialQuery);
  const [submitted, setSubmitted] = useState(Boolean(searchParams.get("q")));
  const [activeTab, setActiveTab] = useState<"restaurants" | "dishes">("restaurants");

  const { vegOnly, toggleVegOnly, cart, addToCart, decrementItem } =
    useSwiggyStore();
  const totals = getCartTotals(cart);

  const normalized = query.trim().toLowerCase();

  const matchingRestaurants = useMemo(() => {
    const base = vegOnly
      ? SWIGGY_RESTAURANTS.filter((r) => r.pureVeg)
      : SWIGGY_RESTAURANTS;
    if (!normalized) return base.slice(0, 5);
    return base.filter(
      (r) =>
        r.name.toLowerCase().includes(normalized) ||
        r.cuisines.some((c) => c.toLowerCase().includes(normalized)) ||
        (normalized === "cake" &&
          (r.name === "Bakingo" || r.name === "Theobroma" || r.id === "cruffin"))
    );
  }, [normalized, vegOnly]);

  const matchingDishes = useMemo(() => {
    const all = getAllMockDishes();
    const filtered = vegOnly ? all.filter((d) => d.veg) : all;
    if (!normalized) return BAKINGO_SEARCH_DISHES;
    const hit = filtered.filter(
      (d) =>
        d.name.toLowerCase().includes(normalized) ||
        d.category.toLowerCase().includes(normalized) ||
        d.restaurantName.toLowerCase().includes(normalized)
    );
    return hit.length > 0 ? hit : BAKINGO_SEARCH_DISHES;
  }, [normalized, vegOnly]);

  const cruffin = SWIGGY_RESTAURANTS[2];
  const bakingo = SWIGGY_RESTAURANTS[3];

  return (
    <div
      onClickCapture={guardNonSifarish}
      className="flex h-full flex-col bg-white"
    >
      {/* Top Search Header */}
      <header className="shrink-0 bg-white px-3.5 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-sifarish-entry="true"
            aria-label="Back"
            onClick={() => router.push("/")}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <p className="flex-1 text-center text-[13px] font-bold text-ink">
            {submitted ? (
              <span className="inline-flex items-center gap-0.5">
                Showing results in{" "}
                <strong className="font-extrabold">Food</strong>
                <ChevronDown className="h-3.5 w-3.5 text-swiggy-orange" />
              </span>
            ) : (
              "Search for dishes & restaurants"
            )}
          </p>
          <span className="w-8" />
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          <SearchBar
            value={query}
            placeholder="Search for dishes & restaurants"
            onChange={(val) => {
              setQuery(val);
              if (submitted && !val.trim()) setSubmitted(false);
            }}
            onClear={() => {
              setQuery("");
              setSubmitted(false);
            }}
          />
          {submitted && (
            <VegToggle checked={vegOnly} onChange={toggleVegOnly} compact />
          )}
        </div>

        {submitted && (
          <div className="mt-2.5 flex items-center gap-6 border-b border-divider px-1">
            {(["restaurants", "dishes"] as const).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative pb-2 text-[13px] font-extrabold capitalize ${
                    active ? "text-ink" : "text-muted"
                  }`}
                >
                  {tab}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-ink" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </header>

      <div className="flex-1 overflow-y-auto px-4 pb-6 no-scrollbar">
        {!submitted ? (
          /* Autocomplete state matching screenshot #5 */
          <div className="space-y-4 pt-2">
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="flex w-full items-center justify-between rounded-[16px] bg-surface px-3 py-2 text-left"
            >
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 overflow-hidden rounded-full bg-canvas">
                  <MockImage
                    src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=200&q=80"
                    alt="Cake"
                  />
                </div>
                <div>
                  <p className="text-[14px] font-extrabold text-ink">
                    {query || "Cake"}
                  </p>
                  <p className="text-[11.5px] text-muted">Dish</p>
                </div>
              </div>
              <Search className="h-4.5 w-4.5 text-muted" />
            </button>

            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="flex w-full items-center gap-3 px-1 py-1 text-left"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white shadow-sm">
                <span className="inline-flex items-center text-[10px] font-black text-ink">
                  Bolt
                  <Zap className="h-2.5 w-2.5 fill-swiggy-orange text-swiggy-orange" />
                </span>
              </div>
              <div>
                <p className="text-[14px] font-extrabold text-ink">
                  Get {query || "Cake"} in 15mins
                </p>
                <p className="text-[11.5px] text-muted">Dish</p>
              </div>
            </button>

            <div className="pt-1">
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-muted">
                Restaurants relevant for &apos;{query || "Cake"}&apos;
              </p>
              <div className="mt-1 divide-y divide-divider">
                {matchingRestaurants.map((r) => (
                  <SwiggyRestaurantCard key={r.id} restaurant={r} variant="search-row" />
                ))}
              </div>
            </div>
          </div>
        ) : activeTab === "restaurants" ? (
          /* Submitted Results matching screenshot #6 */
          <div className="space-y-4 pt-3">
            {/* Large Hero Ad Carousel */}
            <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
              <Link
                href={`/restaurant-menu/${cruffin.id}`}
                className="relative h-[182px] w-[280px] shrink-0 overflow-hidden rounded-[22px] bg-canvas shadow-md"
              >
                <MockImage src={cruffin.imageUrl} alt={cruffin.name} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <span className="absolute top-3 left-3 rounded-md bg-swiggy-orange px-2 py-0.5 text-[10px] font-black text-white">
                  GET 70% OFF
                </span>
                <span className="absolute top-3 right-3 rounded bg-black/50 px-1.5 py-0.5 text-[9px] font-bold text-white/90">
                  AD
                </span>
                <div className="absolute inset-x-3.5 bottom-3 text-white">
                  <p className="text-[16px] font-black leading-tight">
                    {cruffin.name}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-white/90">
                    <span className="inline-flex items-center gap-0.5 text-emerald-300">
                      <Star className="h-3 w-3 fill-emerald-300" />
                      {cruffin.rating}
                    </span>
                    <span>•</span>
                    <span>{cruffin.deliveryTime}</span>
                    <span>•</span>
                    <span>Best In Pure Veg</span>
                  </div>
                </div>
              </Link>

              <Link
                href={`/restaurant-menu/${bakingo.id}`}
                className="relative h-[182px] w-[180px] shrink-0 overflow-hidden rounded-[22px] bg-canvas shadow-md"
              >
                <MockImage src={bakingo.imageUrl} alt={bakingo.name} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <span className="absolute top-3 left-3 rounded-md bg-swiggy-orange px-2 py-0.5 text-[10px] font-black text-white">
                  GET 40% OFF
                </span>
                <div className="absolute inset-x-3 bottom-3 text-white">
                  <p className="text-[15px] font-black leading-tight">{bakingo.name}</p>
                  <p className="mt-0.5 text-[11px] text-white/90">★ 4.5 • 15-20 mins</p>
                </div>
              </Link>
            </div>

            <div>
              <h2 className="text-[15px] font-extrabold text-ink">
                Restaurants matching your search
              </h2>

              <div className="mt-3 rounded-[20px] border border-divider bg-white p-3 shadow-[0_2px_10px_rgba(2,6,12,0.04)]">
                <Link
                  href={`/restaurant-menu/${bakingo.id}`}
                  className="flex items-center gap-3"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[14px] bg-canvas">
                    <MockImage src={bakingo.imageUrl} alt={bakingo.name} />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-1.5 pb-1 pt-3 text-white">
                      <p className="text-[9.5px] font-black leading-none">ITEMS</p>
                      <p className="text-[8.5px] font-bold">AT ₹59</p>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15.5px] font-extrabold text-ink">
                      {bakingo.name}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-1 text-[12px] font-bold text-ink">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-veg text-white">
                        <Star className="h-2.5 w-2.5 fill-white" />
                      </span>
                      <span>
                        {bakingo.rating} ({bakingo.ratingCount}) • {bakingo.deliveryTime}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-muted">
                      {bakingo.locality} • {bakingo.distanceKm} km
                    </p>
                  </div>
                </Link>

                <p className="mt-3.5 mb-2 text-[10px] font-extrabold uppercase tracking-[0.07em] text-muted">
                  Because you searched for &quot;{query || "Cake"}&quot;
                </p>
                <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                  {BAKINGO_SEARCH_DISHES.map((dish) => (
                    <DishCard
                      key={dish.id}
                      dish={dish}
                      variant="compact-row"
                      quantity={cart[dish.id]?.quantity ?? 0}
                      onAdd={(d) => addToCart(d)}
                      onIncrement={(d) => addToCart(d)}
                      onDecrement={decrementItem}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pt-4">
            {matchingDishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                variant="menu-grid"
                quantity={cart[dish.id]?.quantity ?? 0}
                onAdd={(d) => addToCart(d)}
                onIncrement={(d) => addToCart(d)}
                onDecrement={decrementItem}
              />
            ))}
          </div>
        )}
      </div>

      <CartBar itemCount={totals.itemCount} />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}
