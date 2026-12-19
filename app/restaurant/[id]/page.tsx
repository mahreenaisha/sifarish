"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  ShoppingBag,
  Star,
  Tag,
  Utensils,
} from "lucide-react";
import { OrderSheet } from "@/components/OrderSheet";
import { RateSheet } from "@/components/RateSheet";
import { getRestaurantById } from "@/lib/data";
import { fetchRestaurantDetails } from "@/lib/dineout-api";
import { getFriendsVisitedForRestaurant } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import { useSifarishStore } from "@/lib/store";
import { canRate } from "@/lib/verify";
import type { Restaurant } from "@/lib/types";

function RestaurantContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const demoHref = useDemoHref();

  const {
    currentUserId,
    viewAsUserId,
    privacy,
    friendIds,
    bookings,
    myRatings,
  } = useSifarishStore();

  const fallback = getRestaurantById(id);
  const [restaurant, setRestaurant] = useState<Restaurant | undefined>(fallback);
  const [simulated, setSimulated] = useState(true);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [rateOpen, setRateOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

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
        myRatings,
      }),
    [id, viewerId, currentUserId, privacy, friendIds, myRatings]
  );

  const userCanRate = canRate(id, bookings);
  const myExistingRating = myRatings.find(
    (r) => r.userId === currentUserId && r.restaurantId === id
  );

  if (!restaurant) {
    return (
      <main className="p-6 text-center">
        <p className="text-sm font-bold text-ink">Restaurant not found</p>
        <Link href={demoHref("/")} className="mt-3 inline-block text-sm font-bold text-swiggy">
          Back to Home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-full bg-white pb-24">
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white/95 px-4 py-3 backdrop-blur-md">
        <Link
          href={demoHref("/sifarish")}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            simulated
              ? "bg-surface text-muted border border-line"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {loading ? "Loading..." : simulated ? "Simulated" : "Live MCP"}
        </span>
      </div>

      {toast && (
        <div className="mx-4 mt-3 rounded-2xl bg-ink px-4 py-2.5 text-xs font-bold text-white shadow">
          {toast}
        </div>
      )}

      {/* Hero Photo */}
      <div className="px-4 pt-3">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-surface">
          {!imgError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={restaurant.imageUrl}
              alt={restaurant.name}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-swiggy-soft to-[#ffe3cc] text-swiggy">
              <Utensils className="h-9 w-9" />
            </div>
          )}
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-xl bg-ink/85 px-2.5 py-1 text-xs font-bold text-white">
            <Star className="h-3.5 w-3.5 fill-swiggy text-swiggy" />
            {restaurant.avgRating.toFixed(1)}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="space-y-4 px-4 pt-4">
        <div>
          <h1 className="text-xl font-extrabold text-ink">{restaurant.name}</h1>
          <p className="mt-1 text-xs font-medium text-muted">
            {restaurant.cuisine.join(" · ")} · {restaurant.costForTwo}
          </p>
          <div className="mt-2.5 space-y-1 text-xs text-muted">
            <p className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-swiggy" />
              <span>{restaurant.address}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0 text-swiggy" />
              <span>{restaurant.timings}</span>
            </p>
          </div>
        </div>

        {/* Friends Visited Strip (only visited tag + rating, never date/location/status) */}
        <section className="rounded-2xl border border-line bg-surface p-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-ink">
              Friends visited
            </h2>
            {userCanRate && (
              <button
                type="button"
                onClick={() => setRateOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-swiggy-soft px-2.5 py-1 text-[11px] font-bold text-swiggy"
              >
                <CheckCircle2 className="h-3 w-3" />
                {myExistingRating ? `Rated ${myExistingRating.rating}★` : "Rate visit"}
              </button>
            )}
          </div>

          {friendsVisited.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {friendsVisited.map((item) => (
                <div
                  key={item.user.id}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-2.5 py-1.5"
                >
                  <span
                    style={{ backgroundColor: item.user.avatarColor }}
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                  >
                    {item.user.initials}
                  </span>
                  <span className="text-xs font-bold text-ink">{item.user.name}</span>
                  <span className="rounded-md bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-muted">
                    Visited
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-extrabold text-swiggy">
                    <Star className="h-3 w-3 fill-swiggy text-swiggy" />
                    {item.rating}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-muted">
              No friends from your circle have shared a visit here yet.
            </p>
          )}
        </section>

        {/* Dineout Deals */}
        {restaurant.deals.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-sm font-extrabold text-ink">Dineout offers</h2>
            {restaurant.deals.map((deal) => (
              <div
                key={deal.id}
                className="flex items-start gap-2.5 rounded-2xl border border-line bg-white p-3"
              >
                <Tag className="mt-0.5 h-4 w-4 shrink-0 text-swiggy" />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-ink">{deal.title}</p>
                    <span className="rounded-full bg-swiggy-soft px-2 py-0.5 text-[10px] font-bold text-swiggy">
                      {deal.coverCharge === 0 ? "Free" : `₹${deal.coverCharge} prebook`}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted">{deal.description}</p>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Amenities */}
        {restaurant.amenities.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-sm font-extrabold text-ink">Good to know</h2>
            <div className="flex flex-wrap gap-1.5">
              {restaurant.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink"
                >
                  {amenity}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Action Bar */}
      <div className="sticky bottom-0 z-20 mt-6 flex items-center gap-2.5 border-t border-line bg-white px-4 py-3">
        {restaurant.supportsDelivery && (
          <button
            type="button"
            onClick={() => setOrderOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface px-4 py-3.5 text-sm font-bold text-ink"
          >
            <ShoppingBag className="h-4 w-4 text-swiggy" />
            Order
          </button>
        )}
        <Link
          href={demoHref(`/restaurant/${restaurant.id}/book`)}
          className="flex-1 rounded-2xl bg-swiggy py-3.5 text-center text-sm font-bold text-white shadow-sm transition-colors hover:bg-swiggy-hover"
        >
          Book a table
        </Link>
      </div>

      <OrderSheet
        restaurant={orderOpen ? restaurant : null}
        onClose={() => setOrderOpen(false)}
      />

      <RateSheet
        open={rateOpen}
        restaurantId={restaurant.id}
        restaurantName={restaurant.name}
        onClose={() => setRateOpen(false)}
        onSubmitted={({ earnedPoints, capReached, rating }) => {
          setToast(
            earnedPoints > 0
              ? `Saved ${rating}★ · +${earnedPoints} points added!`
              : capReached
                ? `Saved ${rating}★ · Weekly points cap reached (5/5)`
                : `Updated your ${rating}★ rating`
          );
        }}
      />
    </main>
  );
}

export default function RestaurantPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted">Loading restaurant...</div>}>
      <RestaurantContent />
    </Suspense>
  );
}
