"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  ImageIcon,
  MapPin,
  Navigation,
  Phone,
  Share2,
  ShoppingBag,
  Star,
  Utensils,
} from "lucide-react";
import { RateSheet } from "@/components/RateSheet";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { RESTAURANTS, getRestaurantById, getSeedLikesForUser, getUserById } from "@/lib/data";
import { fetchRestaurantDetails } from "@/lib/dineout-api";
import { getFriendsVisitedForRestaurant, resolveUserProfile } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { canRate, getRateVisitType } from "@/lib/verify";
import type { Restaurant } from "@/lib/types";

type DetailTab = "offers" | "menu" | "photos" | "amenities" | "similar";

const GALLERY_FALLBACKS = [
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80",
];

function RestaurantContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;
  const demoHref = useDemoHref();
  const hydrated = useHydrated();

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

  const fallback = getRestaurantById(id);
  const [restaurant, setRestaurant] = useState<Restaurant | undefined>(fallback);
  const [simulated, setSimulated] = useState(true);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("offers");
  const [rateOpen, setRateOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const liked = hydrated && (likedRestaurantIds?.[currentUserId] ?? []).includes(id);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const friendsWhoLiked = useMemo(
    () =>
      (hydrated ? friendIds : [])
        .filter((fid) => getSeedLikesForUser(fid).includes(id))
        .map((fid) => resolveUserProfile(getUserById(fid), profileOverrides[fid]))
        .filter((u): u is NonNullable<typeof u> => Boolean(u)),
    [hydrated, friendIds, id, profileOverrides]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchRestaurantDetails(id).then((res) => {
      if (!active) return;
      if (res) {
        setRestaurant(res.restaurant);
        setSimulated(res.simulated);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [id]);

  const viewerId = viewAsUserId ?? currentUserId;
  const friendsVisited = useMemo(
    () =>
      getFriendsVisitedForRestaurant(id, {
        viewerId,
        currentUserId,
        currentUserPrivacy: privacy,
        acceptedFriendIds: friendIds,
        profileOverrides,
        myRatings,
        visitType: "dineout",
      }),
    [id, viewerId, currentUserId, privacy, friendIds, profileOverrides, myRatings]
  );

  const similarPlaces = useMemo(
    () => RESTAURANTS.filter((r) => r.id !== id).slice(0, 4),
    [id]
  );

  const userCanRate = canRate(id, bookings, deliveryOrders);
  const visitType = getRateVisitType(id, bookings, deliveryOrders);
  const myExistingRating = myRatings.find(
    (r) => r.userId === currentUserId && r.restaurantId === id
  );

  if (!restaurant) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#0d0f12] p-6 text-center text-white">
        <p className="text-sm font-bold">Restaurant not found</p>
        <Link
          href={demoHref("/sifarish")}
          className="mt-3 text-sm font-bold text-[#1ba672]"
        >
          Back to Sifarish
        </Link>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col bg-[#0d0f12] text-white">
      <div className="flex-1 overflow-y-auto pb-32 no-scrollbar">
        {/* Hero Image + Floating Nav matching Media (31).jpg */}
        <div className="relative h-[228px] w-full overflow-hidden bg-[#181b20]">
          {!imgError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={restaurant.imageUrl}
              alt={restaurant.name}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#1c2026] text-white/40">
              <Utensils className="h-10 w-10" />
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(13,15,18,0.65) 0%, rgba(13,15,18,0.12) 45%, rgba(13,15,18,0.92) 100%)",
            }}
          />

          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-3.5 pt-3">
            <button
              type="button"
              aria-label="Back"
              onClick={() => router.back()}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold backdrop-blur-md ${
                  simulated
                    ? "bg-black/55 text-white/80"
                    : "bg-[#1ba672]/25 text-[#4ade80]"
                }`}
              >
                {loading ? "Loading..." : simulated ? "Fixture" : "Live MCP"}
              </span>
              <button
                type="button"
                aria-label={liked ? "Unlike restaurant" : "Like restaurant"}
                aria-pressed={liked}
                onClick={() => {
                  const nowLiked = toggleLikeRestaurant(id);
                  showToast(
                    nowLiked
                      ? "Added to your Liked spots"
                      : "Removed from Liked spots"
                  );
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-transform active:scale-90 ${
                  liked ? "bg-white/95 text-[#f43f5e]" : "bg-black/55 text-white"
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${liked ? "fill-[#f43f5e] text-[#f43f5e]" : ""}`}
                />
              </button>
              <button
                type="button"
                aria-label="Share restaurant"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    showToast("Restaurant link copied");
                  } catch {
                    showToast("Share link ready (demo)");
                  }
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md"
              >
                <Share2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("photos")}
            className="absolute right-3.5 bottom-9 inline-flex items-center gap-1 rounded-lg bg-black/65 px-2 py-1 text-[10.5px] font-bold text-white backdrop-blur-sm hover:bg-black/80"
          >
            <ImageIcon className="h-3 w-3" /> 1/4
          </button>
        </div>

        {/* Overlapping Dark Summary Card matching Media (31).jpg */}
        <div className="-mt-7 relative z-10 mx-3 rounded-[22px] border border-white/10 bg-[#181b20] p-4 shadow-xl">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0">
              <h1 className="text-[20px] font-black leading-tight text-white">
                {restaurant.name}
              </h1>
              <p className="mt-1 truncate text-[12px] text-white/70">
                {restaurant.distanceKm.toFixed(1)} km · {restaurant.area}, Vellore
              </p>
              <p className="mt-0.5 truncate text-[12px] text-white/60">
                {restaurant.cuisine.join(", ")} | {restaurant.costForTwo}
              </p>
            </div>

            <div className="shrink-0 text-center">
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#1ba672] px-2.5 py-1 text-[12.5px] font-black text-white">
                {restaurant.avgRating.toFixed(1)}
                <Star className="h-3 w-3 fill-white text-white" />
              </span>
              <p className="mt-1 text-[10px] font-medium text-white/55">
                VIT rated
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#111418] px-3 py-1.5 text-[11.5px] font-semibold">
              <span className="text-[#34d399]">Open</span>
              <span className="text-white/70">· {restaurant.timings}</span>
            </span>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open directions"
              onClick={() => showToast("Opening directions in Maps")}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#252a32] text-white/85 hover:bg-[#323945]"
            >
              <Navigation className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              aria-label="Call restaurant"
              onClick={() => showToast(`Demo call · ${restaurant.name}`)}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#252a32] text-white/85 hover:bg-[#323945]"
            >
              <Phone className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Sifarish Friends Visited / Ordered Strip */}
          <div className="mt-3.5 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#f47b86]">
                Sifarish · Friends here
              </span>
              {userCanRate && (
                <button
                  type="button"
                  onClick={() => setRateOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#1ba672]/20 px-2.5 py-1 text-[10.5px] font-bold text-[#4ade80]"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {myExistingRating
                    ? `Rated ${myExistingRating.rating}★`
                    : "Rate (+10 pts)"}
                </button>
              )}
            </div>

            {friendsVisited.length > 0 ? (
              <div className="mt-2 flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
                {friendsVisited.map((item) => (
                  <Link
                    key={item.user.id}
                    href={demoHref(`/sifarish/user/${item.user.id}`)}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-[#111418] py-1 pr-2.5 pl-1 transition-colors hover:border-white/25"
                  >
                    <UserAvatar user={item.user} size="xs" />
                    <span className="text-[11px] font-bold text-white">
                      {item.user.name}
                    </span>
                    <span className="text-[9.5px] text-white/55">
                      {item.visitType === "delivery" ? "Ordered" : "Dined"}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[#fde047]">
                      {item.rating}★
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-[11.5px] text-white/50">
                No friends from your circle have shared a rating here yet.
              </p>
            )}

            {friendsWhoLiked.length > 0 && (
              <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-semibold text-white/70">
                <Heart className="h-3 w-3 shrink-0 fill-[#f43f5e] text-[#f43f5e]" />
                <span className="truncate">
                  Liked by{" "}
                  <strong className="font-bold text-white">
                    {friendsWhoLiked.map((u) => u.name).slice(0, 2).join(", ")}
                  </strong>
                  {friendsWhoLiked.length > 2
                    ? ` +${friendsWhoLiked.length - 2} more`
                    : ""}
                </span>
              </div>
            )}
          </div>
        </div>

        {toast && (
          <div className="mx-3 mt-3 rounded-xl bg-[#1ba672] px-3.5 py-2 text-center text-xs font-bold text-white">
            {toast}
          </div>
        )}

        {/* Sticky Pill Tabs matching Media (31–34).jpg */}
        <div className="sticky top-0 z-20 mt-4 bg-[#0d0f12]/95 px-3 py-2 backdrop-blur-md">
          <div className="flex items-center gap-1 rounded-full bg-[#181b20] p-1">
            {(
              [
                { id: "offers", label: "Offers" },
                { id: "menu", label: "Menu" },
                { id: "photos", label: "Photos" },
                { id: "amenities", label: "Amenities" },
                { id: "similar", label: "Similar" },
              ] as const
            ).map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex-1 rounded-full py-1.5 text-[11px] font-extrabold transition-colors ${
                    active ? "bg-white text-[#0d0f12]" : "text-white/65 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 px-3.5 pt-2">
          {/* Offers tab */}
          {activeTab === "offers" && (
            <section className="space-y-3">
              <h2 className="text-[15px] font-extrabold text-white">
                Offers for you
              </h2>
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {restaurant.deals.map((deal) => (
                  <div
                    key={deal.id}
                    className="w-[220px] shrink-0 rounded-2xl border border-white/10 bg-[#181b20] p-3.5"
                  >
                    <span className="inline-block rounded-full bg-[#1ba672]/20 px-2 py-0.5 text-[9.5px] font-extrabold text-[#4ade80]">
                      {deal.coverCharge === 0
                        ? "FREE BOOKING"
                        : `₹${deal.coverCharge} prebook`}
                    </span>
                    <p className="mt-2 text-[13.5px] font-extrabold text-white">
                      {deal.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/60">
                      {deal.description}
                    </p>
                  </div>
                ))}
              </div>
              {restaurant.supportsDelivery && (
                <Link
                  href={demoHref(`/restaurant-menu/${restaurant.id}`)}
                  className="flex items-center justify-between rounded-2xl border border-[#fc8019]/30 bg-[#fc8019]/12 px-4 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fc8019] text-white">
                      <ShoppingBag className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-[13px] font-extrabold text-white">
                        Don&apos;t feel like stepping out?
                      </p>
                      <p className="text-[11px] text-white/70">
                        Order online from {restaurant.name} (simulated)
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-[#fc8019]">›</span>
                </Link>
              )}
            </section>
          )}

          {/* Menu tab */}
          {activeTab === "menu" && (
            <section className="space-y-3">
              <h2 className="text-[15px] font-extrabold text-white">Menu</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-[#181b20] p-3">
                  <div className="flex h-28 items-center justify-center rounded-xl bg-white text-center text-[#0d0f12]">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-wider text-muted">
                        Food Menu
                      </p>
                      <p className="mt-1 text-2xl">🍛</p>
                      <p className="mt-1 text-[10px] font-semibold text-muted">
                        {restaurant.cuisine[0]}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-[11.5px] font-bold text-white/85">
                    Food · 12 pages
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#181b20] p-3">
                  <div className="flex h-28 items-center justify-center rounded-xl bg-white text-center text-[#0d0f12]">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-wider text-muted">
                        Beverages
                      </p>
                      <p className="mt-1 text-2xl">🥤</p>
                      <p className="mt-1 text-[10px] font-semibold text-muted">
                        Shakes &amp; Coffee
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-[11.5px] font-bold text-white/85">
                    Drinks · 3 pages
                  </p>
                </div>
              </div>
              {restaurant.supportsDelivery && (
                <Link
                  href={demoHref(`/restaurant-menu/${restaurant.id}`)}
                  className="block rounded-2xl bg-[#fc8019] py-3 text-center text-xs font-extrabold text-white"
                >
                  Open full Order Online menu
                </Link>
              )}
            </section>
          )}

          {/* Photos tab */}
          {activeTab === "photos" && (
            <section className="space-y-3">
              <h2 className="text-[15px] font-extrabold text-white">Photos</h2>
              <div className="grid grid-cols-2 gap-2">
                {[restaurant.imageUrl, ...GALLERY_FALLBACKS].map((url, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={url}
                    src={url}
                    alt={`${restaurant.name} photo ${i + 1}`}
                    className={`w-full rounded-2xl object-cover ${
                      i === 0 ? "col-span-2 h-40" : "h-28"
                    }`}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Amenities + Location matching Media (33).jpg */}
          {activeTab === "amenities" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-[15px] font-extrabold text-white">
                  Amenities ({restaurant.amenities.length})
                </h2>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  {restaurant.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#181b20] px-3 py-2.5 text-[11.5px] font-semibold text-white/85"
                    >
                      <Star className="h-3.5 w-3.5 shrink-0 text-[#1ba672]" />
                      <span className="truncate">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="text-[15px] font-extrabold text-white">
                  Location
                </h2>
                <div className="mt-2.5 overflow-hidden rounded-2xl border border-white/10 bg-[#181b20]">
                  <div className="relative flex h-28 items-center justify-center bg-gradient-to-br from-[#1f2937] via-[#111827] to-[#0f172a]">
                    <MapPin className="h-8 w-8 text-[#ef4444]" />
                    <span className="absolute right-2.5 bottom-2.5 rounded-lg bg-[#0d0f12]/80 px-2 py-0.5 text-[10px] font-bold text-white/80">
                      {restaurant.distanceKm.toFixed(1)} km from VIT
                    </span>
                  </div>
                  <p className="p-3 text-[11.5px] leading-relaxed text-white/75">
                    {restaurant.address}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Similar tab matching Media (34–35).jpg */}
          {activeTab === "similar" && (
            <section className="space-y-3">
              <h2 className="text-[15px] font-extrabold text-white">
                More near VIT Vellore
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {similarPlaces.map((place) => (
                  <Link
                    key={place.id}
                    href={demoHref(`/restaurant/${place.id}`)}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#181b20]"
                  >
                    <div className="relative h-24 w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={place.imageUrl}
                        alt={place.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute right-1.5 bottom-1.5 inline-flex items-center gap-0.5 rounded-md bg-[#1ba672] px-1.5 py-0.5 text-[10px] font-black text-white">
                        ★ {place.avgRating.toFixed(1)}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-[12px] font-extrabold text-white">
                        {place.name}
                      </p>
                      <p className="truncate text-[10px] text-white/60">
                        {place.distanceKm.toFixed(1)} km · {place.locality}
                      </p>
                      <p className="mt-1 truncate text-[10px] font-bold text-[#4ade80]">
                        {place.deals[0]?.title ?? "Dineout available"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Bottom Sticky CTA matching Media (31).jpg + Order Online */}
      <div className="absolute inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#0d0f12]/95 px-3.5 pt-2.5 pb-3.5 backdrop-blur-md">
        <div className="mb-2 flex items-center justify-center gap-1.5 text-[10.5px] font-bold text-[#f47b86]">
          <span>Earn +10 Sifarish points when you rate a verified visit</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href={demoHref(`/restaurant/${restaurant.id}/book`)}
            className={`flex-1 rounded-2xl py-3.5 text-center text-[13.5px] font-extrabold transition-colors ${
              restaurant.supportsDelivery
                ? "bg-[#252a32] text-white hover:bg-[#2f3540]"
                : "bg-[#1ba672] text-white hover:bg-[#159363]"
            }`}
          >
            Book a table
          </Link>
          {restaurant.supportsDelivery ? (
            <Link
              href={demoHref(`/restaurant-menu/${restaurant.id}`)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#1ba672] py-3.5 text-[13.5px] font-extrabold text-white hover:bg-[#159363]"
            >
              <ShoppingBag className="h-4 w-4" />
              Order online
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                setToast("DineCash bill pay is simulated in this demo");
                setTimeout(() => setToast(null), 2000);
              }}
              className="flex-1 rounded-2xl bg-[#1ba672] py-3.5 text-[13.5px] font-extrabold text-white hover:bg-[#159363]"
            >
              Pay bill now
            </button>
          )}
        </div>
      </div>

      <RateSheet
        open={rateOpen}
        restaurantId={restaurant.id}
        restaurantName={restaurant.name}
        visitType={visitType}
        onClose={() => setRateOpen(false)}
        onSubmitted={({ earnedPoints, capReached, rating }) => {
          setToast(
            earnedPoints > 0
              ? `Saved ${rating}★ · +${earnedPoints} points added!`
              : capReached
                ? `Saved ${rating}★ · Weekly points cap reached (5/5)`
                : `Updated your ${rating}★ rating`
          );
          setTimeout(() => setToast(null), 2500);
        }}
      />
    </div>
  );
}

export default function RestaurantPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center bg-[#0d0f12] text-sm text-white/60">
          Loading restaurant...
        </div>
      }
    >
      <RestaurantContent />
    </Suspense>
  );
}
