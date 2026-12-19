"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, Heart, ShoppingBag, Star, Users } from "lucide-react";
import type { FriendRatingBadge } from "@/lib/feed";
import type { Restaurant } from "@/lib/types";
import { UserAvatar } from "./UserAvatar";

interface SifarishCardProps {
  variant: "mini-portrait" | "full-vertical";
  restaurant: Restaurant;
  href: string;
  ratings: FriendRatingBadge[];
  avgFriendRating?: number;
  studentsThisMonth?: number;
  offerText?: string;
}

function AvatarStack({ ratings }: { ratings: FriendRatingBadge[] }) {
  const shown = ratings.slice(0, 3);
  if (shown.length === 0) return null;
  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map((badge) => (
        <UserAvatar
          key={badge.user.id}
          user={badge.user}
          size="xs"
          title={`${badge.user.name} · ${badge.rating}★`}
          className="border-[1.5px] border-white shadow-xs"
        />
      ))}
    </div>
  );
}

export function SifarishCard({
  variant,
  restaurant,
  href,
  ratings,
  avgFriendRating,
  studentsThisMonth,
  offerText,
}: SifarishCardProps) {
  const [imgErr, setImgErr] = useState(false);

  const primaryOffer =
    offerText ??
    restaurant.deals[0]?.title ??
    `${restaurant.costForTwo} · Dineout`;

  const displayRating = avgFriendRating ?? restaurant.avgRating;

  if (variant === "mini-portrait") {
    return (
      <Link
        href={href}
        className="group block w-[132px] shrink-0 overflow-hidden rounded-[18px] bg-white transition-transform active:scale-[0.98]"
      >
        <div className="relative h-[132px] w-full overflow-hidden rounded-[18px] bg-surface">
          {!imgErr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={restaurant.imageUrl}
              alt={restaurant.name}
              onError={() => setImgErr(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3b1764]/15 via-[#832a6c]/15 to-[#e15759]/20 text-[28px]">
              🍽️
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
            style={{
              background:
                "linear-gradient(to top, rgba(2,6,12,0.82) 0%, rgba(2,6,12,0) 100%)",
            }}
          />

          <div className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-black text-ink shadow-sm">
            <Star className="h-2.5 w-2.5 fill-action-green text-action-green" />
            <span>{displayRating.toFixed(1)}</span>
          </div>

          <button
            type="button"
            aria-label="Save place"
            onClick={(e) => e.preventDefault()}
            className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-[2px]"
          >
            <Heart className="h-3.5 w-3.5" />
          </button>

          <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1">
            <span className="truncate text-[11px] font-black text-white">
              {primaryOffer.length > 16
                ? primaryOffer.slice(0, 15) + "…"
                : primaryOffer}
            </span>
          </div>
        </div>

        <div className="px-0.5 pt-2">
          <p className="truncate text-[12.5px] font-extrabold leading-tight text-ink">
            {restaurant.name}
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            {ratings.length > 0 ? (
              <>
                <AvatarStack ratings={ratings} />
                <span className="truncate text-[10.5px] font-semibold text-muted">
                  {ratings.length === 1
                    ? ratings[0].user.name
                    : `${ratings.length} friends`}
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1 truncate text-[10.5px] font-semibold text-muted">
                <Users className="h-3 w-3 text-[#832a6c]" />
                {studentsThisMonth ?? 18}+ students
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="group block overflow-hidden rounded-[22px] bg-white shadow-[0_3px_14px_rgba(2,6,12,0.06)] transition-transform active:scale-[0.99]"
    >
      <div className="relative h-[176px] w-full overflow-hidden bg-surface">
        {!imgErr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            onError={() => setImgErr(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3b1764]/15 via-[#832a6c]/15 to-[#e15759]/20 text-[42px]">
            🍽️
          </div>
        )}

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
          style={{
            background:
              "linear-gradient(to top, rgba(2,6,12,0.82) 0%, rgba(2,6,12,0) 100%)",
          }}
        />

        {/* Top-left offer/campus pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {restaurant.deals[0] && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-black text-[#6e2170] shadow-sm">
              {restaurant.deals[0].coverCharge === 0
                ? "FREE BOOKING"
                : restaurant.deals[0].title.slice(0, 18)}
            </span>
          )}
          {studentsThisMonth ? (
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-[2px]">
              {studentsThisMonth} VIT students
            </span>
          ) : null}
        </div>

        <button
          type="button"
          aria-label="Bookmark"
          onClick={(e) => e.preventDefault()}
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-[2px]"
        >
          <Bookmark className="h-4 w-4" />
        </button>

        {/* Bottom-left friend rating overlay */}
        {ratings.length > 0 && (
          <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/60 py-1 pr-2.5 pl-1.5 text-white backdrop-blur-[4px]">
            <AvatarStack ratings={ratings} />
            <span className="text-[11px] font-bold">
              {ratings[0].user.name}
              {ratings.length > 1 ? ` +${ratings.length - 1}` : ""} rated{" "}
              {displayRating.toFixed(1)}★
            </span>
          </div>
        )}

        {/* Swiggy-style bottom-right cutout notch */}
        <div className="absolute right-0 bottom-0 flex items-center gap-1 rounded-tl-[16px] bg-white px-3 pt-2 pb-1 text-[11px] font-black text-ink">
          <Star className="h-3.5 w-3.5 fill-action-green text-action-green" />
          <span>{restaurant.avgRating.toFixed(1)}</span>
          <span className="text-muted">· Dineout</span>
        </div>
      </div>

      <div className="px-3.5 pt-2.5 pb-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[16px] font-extrabold tracking-tight text-ink">
              {restaurant.name}
            </h3>
            <p className="mt-0.5 truncate text-[12px] font-medium text-muted">
              {restaurant.cuisine.join(" · ")} · {restaurant.costForTwo}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="rounded-full bg-mint-soft px-2 py-0.5 text-[10px] font-extrabold text-action-green">
              Dineout
            </span>
            {restaurant.supportsDelivery && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-swiggy-soft px-2 py-0.5 text-[10px] font-extrabold text-swiggy-orange">
                <ShoppingBag className="h-2.5 w-2.5" />
                Order
              </span>
            )}
          </div>
        </div>

        <p className="mt-1.5 truncate text-[11.5px] font-semibold text-[#6e2170]">
          {primaryOffer}
        </p>
      </div>
    </Link>
  );
}
