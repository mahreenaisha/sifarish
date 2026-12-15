"use client";

import { useState } from "react";
import Link from "next/link";
import { GraduationCap, MapPin, ShoppingBag, Star, Utensils } from "lucide-react";
import type { FriendRatingBadge } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import type { Restaurant } from "@/lib/types";

interface RestaurantCardProps {
  restaurant: Restaurant;
  variant: "feed" | "deck" | "college";
  friendRatings?: FriendRatingBadge[];
  studentsThisMonth?: number;
  showActions?: boolean;
  onOrderClick?: (restaurant: Restaurant) => void;
}

export function RestaurantCard({
  restaurant,
  variant,
  friendRatings = [],
  studentsThisMonth,
  showActions,
  onOrderClick,
}: RestaurantCardProps) {
  const [imgError, setImgError] = useState(false);
  const demoHref = useDemoHref();
  const displayActions = showActions ?? variant !== "deck";

  const topFriends = friendRatings.slice(0, 3);
  const friendSummary = friendRatings
    .slice(0, 2)
    .map((f) => `${f.user.name} ${f.rating}`)
    .join(", ");
  const extraCount = friendRatings.length > 2 ? ` +${friendRatings.length - 2}` : "";

  const bestDeal = restaurant.deals[0];

  const cardBody = (
    <>
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-surface">
        {!imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-swiggy-soft to-[#ffe3cc] text-swiggy">
            <Utensils className="h-8 w-8" />
            <span className="mt-1 text-xs font-semibold text-ink/70">{restaurant.cuisine[0]}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />
        {bestDeal && (
          <span className="absolute bottom-2.5 left-3 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm">
            {bestDeal.discountPercentage > 0
              ? `${bestDeal.discountPercentage}% OFF · Dineout`
              : "Dineout"}
          </span>
        )}
        <span className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-lg bg-ink/85 px-2 py-1 text-[11px] font-semibold text-white">
          <Star className="h-3 w-3 fill-swiggy text-swiggy" />
          {restaurant.avgRating.toFixed(1)}
        </span>
      </div>

      <div className="mt-3 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[16px] font-bold leading-snug text-ink">{restaurant.name}</h3>
          <span className="shrink-0 text-xs font-medium text-muted">
            {restaurant.costForTwo}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="truncate">{restaurant.cuisine.slice(0, 2).join(" · ")}</span>
          <span aria-hidden="true">•</span>
          <span className="inline-flex shrink-0 items-center gap-0.5">
            <MapPin className="h-3 w-3" />
            {restaurant.distanceKm.toFixed(1)} km
          </span>
        </div>

        {variant !== "college" && friendRatings.length > 0 && (
          <div className="flex items-center gap-2.5 pt-1">
            <div className="flex -space-x-2">
              {topFriends.map((f) => (
                <span
                  key={f.user.id}
                  style={{ backgroundColor: f.user.avatarColor }}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white"
                  title={f.user.name}
                >
                  {f.user.initials}
                </span>
              ))}
            </div>
            <p className="text-xs font-semibold text-ink">
              {friendSummary}
              {extraCount && <span className="font-medium text-muted">{extraCount}</span>}
            </p>
          </div>
        )}

        {variant === "college" && typeof studentsThisMonth === "number" && (
          <div className="flex items-center gap-2 pt-1">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-swiggy-soft text-swiggy">
              <GraduationCap className="h-3.5 w-3.5" />
            </span>
            <p className="text-xs font-semibold text-ink">
              {studentsThisMonth} students from VIT went here this month
            </p>
          </div>
        )}
      </div>
    </>
  );

  return (
    <article className="group rounded-2xl border border-line bg-white p-3.5 shadow-[0_2px_12px_rgba(30,26,23,0.04)]">
      {variant === "deck" ? (
        <div>{cardBody}</div>
      ) : (
        <Link href={demoHref(`/restaurant/${restaurant.id}`)} className="block">
          {cardBody}
        </Link>
      )}

      {displayActions && (
        <div className="mt-3.5 flex items-center gap-2">
          <Link
            href={demoHref(`/restaurant/${restaurant.id}/book`)}
            className="flex-1 rounded-xl bg-swiggy px-3.5 py-2.5 text-center text-xs font-bold text-white transition-colors hover:bg-swiggy-hover"
          >
            Book a table
          </Link>
          {restaurant.supportsDelivery && (
            <button
              type="button"
              onClick={() => onOrderClick?.(restaurant)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-bold text-ink transition-colors hover:border-swiggy/40 hover:bg-swiggy-soft/50"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-swiggy" />
              Order
            </button>
          )}
        </div>
      )}
    </article>
  );
}
