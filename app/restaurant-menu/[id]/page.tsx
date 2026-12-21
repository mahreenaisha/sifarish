"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BadgePercent,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Heart,
  Share2,
  Star,
} from "lucide-react";
import { RateSheet } from "@/components/RateSheet";
import { CartBar } from "@/components/swiggy/CartBar";
import { CustomizationSheet } from "@/components/swiggy/CustomizationSheet";
import { DishCard } from "@/components/swiggy/DishCard";
import { SearchBar } from "@/components/swiggy/SearchBar";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { VegMark } from "@/components/swiggy/VegMark";
import {
  THEOBROMA_DISHES,
  getSwiggyRestaurant,
} from "@/data/swiggy/catalog";
import type { SwiggyDish } from "@/data/swiggy/types";
import { getRestaurantById, getSeedLikesForUser, getUserById } from "@/lib/data";
import { getFriendsVisitedForRestaurant, resolveUserProfile } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import { useSifarishStore } from "@/lib/store";
import { getCartTotals, useSwiggyStore } from "@/lib/swiggy-store";
import { useHydrated } from "@/lib/useHydrated";
import { canRate } from "@/lib/verify";

function RestaurantMenuContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const demoHref = useDemoHref();
  const hydrated = useHydrated();
  const recommendedRef = useRef<HTMLElement>(null);
  const restaurant = getSwiggyRestaurant(params.id);
  const sifarishRestaurant = getRestaurantById(params.id);

  const {
    currentUserId,
    viewAsUserId,
    privacy,
    friendIds,
    profileOverrides,
    likedRestaurantIds,
    bookings,
    deliveryOrders,
    myRatings,
    toggleLikeRestaurant,
  } = useSifarishStore();

  const [offerIdx, setOfferIdx] = useState(0);
  const [dishQuery, setDishQuery] = useState("");
  const [filterVeg, setFilterVeg] = useState(false);
  const [filterNonVeg, setFilterNonVeg] = useState(false);
  const [filterTopRated, setFilterTopRated] = useState(false);
  const [filterBogo, setFilterBogo] = useState(false);
  const [filterBestseller, setFilterBestseller] = useState(false);
  const [customizing, setCustomizing] = useState<SwiggyDish | null>(null);
  const [rateOpen, setRateOpen] = useState(searchParams.get("rate") === "1");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("rate") === "1" && sifarishRestaurant) {
      setRateOpen(true);
    }
  }, [searchParams, sifarishRestaurant]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const liked = Boolean(
    hydrated &&
      sifarishRestaurant &&
      (likedRestaurantIds?.[currentUserId] ?? []).includes(sifarishRestaurant.id)
  );

  const friendsWhoLiked = useMemo(() => {
    if (!hydrated || !sifarishRestaurant) return [];
    return friendIds
      .filter((fid) => getSeedLikesForUser(fid).includes(sifarishRestaurant.id))
      .map((fid) => resolveUserProfile(getUserById(fid), profileOverrides[fid]))
      .filter((u): u is NonNullable<typeof u> => Boolean(u));
  }, [hydrated, sifarishRestaurant, friendIds, profileOverrides]);

  const { cart, addToCart, decrementItem } = useSwiggyStore();
  const totals = getCartTotals(cart);

  const viewerId = viewAsUserId ?? currentUserId;
  const friendsOrdered = useMemo(() => {
    if (!sifarishRestaurant) return [];
    return getFriendsVisitedForRestaurant(sifarishRestaurant.id, {
      viewerId,
      currentUserId,
      currentUserPrivacy: privacy,
      acceptedFriendIds: friendIds,
      profileOverrides,
      myRatings,
      visitType: "delivery",
    });
  }, [
    sifarishRestaurant,
    viewerId,
    currentUserId,
    privacy,
    friendIds,
    profileOverrides,
    myRatings,
  ]);

  const userCanRate = sifarishRestaurant
    ? canRate(sifarishRestaurant.id, bookings, deliveryOrders)
    : false;
  const myExistingRating = sifarishRestaurant
    ? myRatings.find(
        (r) => r.userId === currentUserId && r.restaurantId === sifarishRestaurant.id
      )
    : undefined;

  const offers = restaurant.carouselOffers ?? [
    {
      id: "default-1",
      title: "40% off upto ₹80",
      subtitle: "USE TRYNEW | ABOVE ₹179",
      code: "TRYNEW",
    },
    {
      id: "default-2",
      title: "Flat ₹125 off",
      subtitle: "USE FLAVORFUL | ABOVE ₹399",
      code: "FLAVORFUL",
    },
    {
      id: "default-3",
      title: "Free delivery on ₹99+",
      subtitle: "SWIGGY ONE EXCLUSIVE",
      code: "FREEDEL",
    },
  ];
  const currentOffer = offers[offerIdx % offers.length];

  const dishes = useMemo(() => {
    const q = dishQuery.trim().toLowerCase();
    return THEOBROMA_DISHES.map((d, idx) => ({
      ...d,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      // Flag a few items cleanly for Buy 1 Get 1 filter demo
      isBogo: idx % 4 === 0,
    })).filter((d) => {
      if (filterVeg && !d.veg) return false;
      if (filterNonVeg && d.veg) return false;
      if (filterTopRated && d.rating < 4.0) return false;
      if (filterBogo && !d.isBogo) return false;
      if (filterBestseller && d.badge !== "Bestseller") return false;
      if (q && !d.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [
    dishQuery,
    filterVeg,
    filterNonVeg,
    filterTopRated,
    filterBogo,
    filterBestseller,
    restaurant.id,
    restaurant.name,
  ]);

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
        {/* Curved Dark Espresso Header matching Media (46–47).jpg */}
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
              {sifarishRestaurant && (
                <button
                  type="button"
                  aria-label={liked ? "Unlike restaurant" : "Like restaurant"}
                  aria-pressed={liked}
                  onClick={() => {
                    const nowLiked = toggleLikeRestaurant(sifarishRestaurant.id);
                    showToast(
                      nowLiked
                        ? "Added to your Liked spots"
                        : "Removed from Liked spots"
                    );
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-full border transition-transform active:scale-90 ${
                    liked
                      ? "border-white bg-white text-[#f43f5e]"
                      : "border-white/25 bg-white/10 text-white"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${liked ? "fill-[#f43f5e]" : ""}`}
                  />
                </button>
              )}
              <button
                type="button"
                aria-label="Share menu"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    showToast("Menu link copied");
                  } catch {
                    showToast("Menu link ready (demo)");
                  }
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Floating White Summary Card — pure offers carousel matching Media (46–47) */}
          <div className="mt-3 rounded-[20px] bg-white p-4 text-ink shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h1 className="text-[19px] font-black leading-tight text-ink">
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

            {/* Offers-only row matching Media (46–47) */}
            <button
              type="button"
              onClick={() => setOfferIdx((i) => i + 1)}
              className="mt-3 flex w-full items-center justify-between border-t border-divider pt-3 text-left"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-swiggy-orange text-white shadow-xs">
                  <BadgePercent className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[13.5px] font-extrabold leading-tight text-ink">
                    {currentOffer.title}
                  </p>
                  <p className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-muted">
                    {currentOffer.subtitle}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10.5px] font-extrabold text-swiggy-orange">
                  {(offerIdx % offers.length) + 1}/{offers.length}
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

        {toast && (
          <div className="mx-4 mt-3 rounded-xl bg-ink px-3.5 py-2 text-center text-xs font-bold text-white">
            {toast}
          </div>
        )}

        {/* Sifarish Friends Ordered strip (below header so offer row stays pure offers) */}
        {sifarishRestaurant && (
          <section className="mx-4 mt-3 rounded-2xl border border-[#ebd8f0] bg-[#faf5fc] px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#6e2170]">
                Sifarish · Friends ordered
              </span>
              {userCanRate && (
                <button
                  type="button"
                  onClick={() => setRateOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#6e2170] px-2.5 py-0.5 text-[10px] font-bold text-white"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {myExistingRating
                    ? `Rated ${myExistingRating.rating}★`
                    : "Rate (+10 pts)"}
                </button>
              )}
            </div>

            {friendsOrdered.length > 0 ? (
              <div className="mt-2 flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
                {friendsOrdered.map((item) => (
                  <Link
                    key={item.user.id}
                    href={demoHref(`/sifarish/user/${item.user.id}`)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#e3cde9] bg-white py-1 pr-2.5 pl-1 shadow-2xs"
                  >
                    <UserAvatar user={item.user} size="xs" />
                    <span className="text-[11px] font-bold text-ink">
                      {item.user.name}
                    </span>
                    <span className="text-[9.5px] font-semibold text-muted">
                      Ordered
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[10.5px] font-extrabold text-swiggy-orange">
                      {item.rating}★
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-muted">
                No friends from your circle have ordered delivery here yet.
              </p>
            )}
            {friendsWhoLiked.length > 0 && (
              <div className="mt-2 flex items-center gap-1.5 text-[10.5px] font-semibold text-ink-soft">
                <Heart className="h-3 w-3 shrink-0 fill-[#f43f5e] text-[#f43f5e]" />
                <span className="truncate">
                  Liked by{" "}
                  <strong className="font-bold text-ink">
                    {friendsWhoLiked.map((u) => u.name).slice(0, 2).join(", ")}
                  </strong>
                  {friendsWhoLiked.length > 2
                    ? ` +${friendsWhoLiked.length - 2} more`
                    : ""}
                </span>
              </div>
            )}
          </section>
        )}

        {/* Search & Dietary / Offer Filters matching Media (46–47).jpg (NO Bolt) */}
        <div className="space-y-3 px-4 pt-3.5">
          <SearchBar
            value={dishQuery}
            onChange={setDishQuery}
            onClear={() => setDishQuery("")}
            placeholder="Search for dishes"
            variant="subtle"
          />

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {/* Veg mini switch-toggle matching Media (46–47) */}
            <button
              type="button"
              role="switch"
              aria-checked={filterVeg}
              aria-label="Veg only"
              onClick={() => {
                setFilterVeg((v) => !v);
                setFilterNonVeg(false);
              }}
              className={`inline-flex h-8 shrink-0 items-center rounded-xl border px-2 transition-colors ${
                filterVeg ? "border-veg bg-mint-soft" : "border-line bg-white"
              }`}
            >
              <span
                className={`relative inline-flex h-3.5 w-9 items-center rounded-full transition-colors ${
                  filterVeg ? "bg-veg/35" : "bg-[#e5e7eb]"
                }`}
              >
                <span
                  className={`flex items-center justify-center transition-transform ${
                    filterVeg ? "translate-x-5" : "translate-x-0"
                  }`}
                >
                  <VegMark veg size="xs" />
                </span>
              </span>
            </button>

            {/* Non-veg mini switch-toggle matching Media (46–47) */}
            <button
              type="button"
              role="switch"
              aria-checked={filterNonVeg}
              aria-label="Non-veg only"
              onClick={() => {
                setFilterNonVeg((v) => !v);
                setFilterVeg(false);
              }}
              className={`inline-flex h-8 shrink-0 items-center rounded-xl border px-2 transition-colors ${
                filterNonVeg
                  ? "border-nonveg bg-rose-50"
                  : "border-line bg-white"
              }`}
            >
              <span
                className={`relative inline-flex h-3.5 w-9 items-center rounded-full transition-colors ${
                  filterNonVeg ? "bg-nonveg/35" : "bg-[#e5e7eb]"
                }`}
              >
                <span
                  className={`flex items-center justify-center transition-transform ${
                    filterNonVeg ? "translate-x-5" : "translate-x-0"
                  }`}
                >
                  <VegMark veg={false} size="xs" />
                </span>
              </span>
            </button>

            {/* Ratings 4.0+ */}
            <button
              type="button"
              onClick={() => setFilterTopRated((v) => !v)}
              className={`inline-flex h-8 shrink-0 items-center rounded-xl border px-3 text-[11.5px] font-bold transition-colors ${
                filterTopRated
                  ? "border-ink bg-[#f2f3f5] text-ink"
                  : "border-line bg-white text-ink"
              }`}
            >
              Ratings 4.0+
            </button>

            {/* Buy 1 Get 1 */}
            <button
              type="button"
              onClick={() => setFilterBogo((v) => !v)}
              className={`inline-flex h-8 shrink-0 items-center rounded-xl border px-3 text-[11.5px] font-bold transition-colors ${
                filterBogo
                  ? "border-ink bg-[#f2f3f5] text-ink"
                  : "border-line bg-white text-ink"
              }`}
            >
              Buy 1 Get 1
            </button>

            {/* Bestseller */}
            <button
              type="button"
              onClick={() => setFilterBestseller((v) => !v)}
              className={`inline-flex h-8 shrink-0 items-center rounded-xl border px-3 text-[11.5px] font-bold transition-colors ${
                filterBestseller
                  ? "border-ink bg-[#f2f3f5] text-ink"
                  : "border-line bg-white text-ink"
              }`}
            >
              Bestseller
            </button>
          </div>
        </div>

        {/* Recommended 2-Column Dish Grid */}
        <section ref={recommendedRef} className="px-4 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-extrabold text-ink">
              Recommended ({dishes.length})
            </h2>
            <ChevronDown className="h-4.5 w-4.5 text-ink" />
          </div>

          {dishes.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted">
              No dishes match the selected filters.
            </p>
          ) : (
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
          )}
        </section>
      </div>

      {/* Floating black ITEMS FAB */}
      <button
        type="button"
        onClick={() => {
          setDishQuery("");
          setFilterVeg(false);
          setFilterNonVeg(false);
          setFilterTopRated(false);
          setFilterBogo(false);
          setFilterBestseller(false);
          recommendedRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          showToast(`Showing all ${THEOBROMA_DISHES.length} recommended items`);
        }}
        aria-label="Jump to menu items"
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

      {sifarishRestaurant && (
        <RateSheet
          open={rateOpen}
          restaurantId={sifarishRestaurant.id}
          restaurantName={sifarishRestaurant.name}
          visitType="delivery"
          onClose={() => setRateOpen(false)}
          onSubmitted={({ earnedPoints, capReached, rating }) => {
            showToast(
              earnedPoints > 0
                ? `Saved ${rating}★ · +${earnedPoints} points added!`
                : capReached
                  ? `Saved ${rating}★ · Weekly points cap reached (5/5)`
                  : `Updated your ${rating}★ rating`
            );
          }}
        />
      )}
    </div>
  );
}

export default function RestaurantMenuPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted">Loading menu...</div>}>
      <RestaurantMenuContent />
    </Suspense>
  );
}
