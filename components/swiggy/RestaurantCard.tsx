"use client";

import Link from "next/link";
import { Award, Heart, MoreVertical, Star, Zap } from "lucide-react";
import type { SwiggyRestaurant } from "@/data/swiggy/types";
import { MockImage } from "./MockImage";

interface SwiggyRestaurantCardProps {
  restaurant: SwiggyRestaurant;
  variant: "mini-portrait" | "full-vertical" | "search-row";
  href?: string;
}

function OneBadge() {
  return (
    <span className="inline-flex items-center rounded-full bg-white/95 px-2 py-[2px] text-[10px] font-black lowercase tracking-tight text-[#e11d48] shadow-sm">
      one
    </span>
  );
}

export function SwiggyRestaurantCard({
  restaurant,
  variant,
  href = `/restaurant-menu/${restaurant.id}`,
}: SwiggyRestaurantCardProps) {
  if (variant === "mini-portrait") {
    return (
      <Link href={href} className="block w-[112px] shrink-0">
        <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-[16px] bg-canvas">
          <MockImage
            src={restaurant.imageUrl}
            alt={restaurant.name}
            fallbackLabel={restaurant.name}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

          {restaurant.isOne && (
            <div className="absolute top-2 left-2">
              <OneBadge />
            </div>
          )}
          <button
            type="button"
            aria-label="Favorite"
            onClick={(e) => e.preventDefault()}
            className="absolute top-2 right-2 text-white/95 drop-shadow"
          >
            <Heart className="h-4 w-4" strokeWidth={2.2} />
          </button>

          <div className="absolute inset-x-2 bottom-1.5 flex items-end justify-between gap-1 text-white">
            <div className="min-w-0 leading-tight">
              {restaurant.offerHeadline && (
                <p className="text-[11.5px] font-black tracking-tight">
                  {restaurant.offerHeadline}
                </p>
              )}
              {restaurant.offerSubline && (
                <p className="text-[9px] font-extrabold opacity-95">
                  {restaurant.offerSubline}
                </p>
              )}
            </div>
            {restaurant.isAd && (
              <span className="shrink-0 text-[8.5px] font-bold tracking-wider text-white/75">
                AD
              </span>
            )}
          </div>
        </div>

        <div className="mt-1.5 space-y-0.5 px-0.5">
          <h3 className="truncate text-[13px] font-extrabold leading-tight text-ink">
            {restaurant.name}
          </h3>
          <div className="flex items-center gap-1 text-[11px] font-bold text-ink-soft">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-veg text-white">
              <Star className="h-2.5 w-2.5 fill-white" />
            </span>
            <span>
              {restaurant.rating.toFixed(1)} · {restaurant.deliveryTime}
            </span>
          </div>
          <p className="truncate text-[11px] text-muted">
            {restaurant.cuisines[0]}
          </p>
        </div>
      </Link>
    );
  }

  if (variant === "search-row") {
    return (
      <Link href={href} className="flex items-center gap-3 py-2">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[12px] border border-line bg-canvas">
          <MockImage
            src={restaurant.imageUrl}
            alt={restaurant.name}
            fallbackLabel={restaurant.name}
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[14px] font-extrabold text-ink">
            {restaurant.name}
          </h3>
          <div className="mt-0.5 flex items-center gap-1 text-[11.5px] font-semibold text-ink-soft">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-veg text-white">
              <Star className="h-2.5 w-2.5 fill-white" />
            </span>
            <span>
              {restaurant.rating.toFixed(1)} ({restaurant.ratingCount}) · {restaurant.deliveryTime}
            </span>
          </div>
          <p className="truncate text-[11.5px] text-muted">
            {restaurant.locality}
          </p>
        </div>
      </Link>
    );
  }

  // full-vertical variant with white cutout delivery-time notch on bottom-right
  return (
    <Link
      href={href}
      className="block overflow-hidden rounded-[20px] bg-white shadow-[0_3px_14px_rgba(2,6,12,0.07)]"
    >
      <div className="relative aspect-[16/9.4] w-full overflow-hidden bg-canvas">
        <MockImage
          src={restaurant.imageUrl}
          alt={restaurant.name}
          fallbackLabel={restaurant.name}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 to-transparent" />

        <div className="absolute top-3 right-3 flex items-center gap-2 text-white">
          <button
            type="button"
            aria-label="Favorite"
            onClick={(e) => e.preventDefault()}
            className="drop-shadow"
          >
            <Heart className="h-5 w-5" strokeWidth={2.2} />
          </button>
          <MoreVertical className="h-4.5 w-4.5 drop-shadow" />
        </div>

        {restaurant.offerHeadline && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-white">
            <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-swiggy-orange text-[10px] font-black">
              %
            </span>
            <span className="text-[13px] font-extrabold tracking-tight drop-shadow">
              {restaurant.offerHeadline}
            </span>
          </div>
        )}

        {/* White bottom-right cutout notch matching Swiggy EatRight/Food cards */}
        <div className="absolute right-0 bottom-0 rounded-tl-[16px] bg-white px-3 pt-1.5 pb-1 text-right shadow-sm">
          <span className="absolute -top-3.5 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-swiggy-orange text-white shadow">
            <Zap className="h-3 w-3 fill-white" />
          </span>
          <p className="text-[11px] font-black leading-tight text-ink">
            {restaurant.deliveryTime.toUpperCase()}
          </p>
          {restaurant.freeDelivery && (
            <p className="text-[9.5px] font-extrabold tracking-tight text-swiggy-orange">
              FREE DELIVERY
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1 px-3.5 pt-2.5 pb-3.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-ink-soft">
          {restaurant.boltTime && (
            <span className="inline-flex items-center gap-0.5">
              <span className="font-black text-ink">Bolt</span>
              <Zap className="h-3 w-3 fill-swiggy-orange text-swiggy-orange" />
              <span className="font-semibold text-muted">
                Food in {restaurant.boltTime}
              </span>
            </span>
          )}
          {restaurant.award && (
            <span className="inline-flex items-center gap-1 text-muted">
              <Award className="h-3 w-3 text-amber-500" />
              {restaurant.award}
            </span>
          )}
        </div>

        <h3 className="text-[16px] font-extrabold leading-snug text-ink">
          {restaurant.name}
        </h3>
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-soft">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-veg text-white">
            <Star className="h-2.5 w-2.5 fill-white" />
          </span>
          <span className="font-bold text-ink">
            {restaurant.rating.toFixed(1)} ({restaurant.ratingCount})
          </span>
          <span>•</span>
          <span className="truncate text-muted">
            {restaurant.locality}, {restaurant.distanceKm} km
          </span>
        </div>
        <p className="text-[12px] text-muted">
          {restaurant.cuisines.join(", ")} • {restaurant.costForTwo}
        </p>
      </div>
    </Link>
  );
}
