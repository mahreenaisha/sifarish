"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Sparkles, Star, Users } from "lucide-react";
import { CircleVerdictBar } from "@/components/sifarish/CircleVerdictBar";
import type { FriendRatingBadge, GroupMatchResult } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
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
  dark?: boolean;
  actionBadge?: "dineout" | "delivery";
  groupMatch?: GroupMatchResult | null;
}

function AvatarStack({
  ratings,
  dark,
}: {
  ratings: FriendRatingBadge[];
  dark?: boolean;
}) {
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
          className={`border-[1.5px] shadow-xs ${
            dark ? "border-[#181b20]" : "border-white"
          }`}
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
  dark = false,
  actionBadge = "dineout",
  groupMatch = null,
}: SifarishCardProps) {
  const [imgErr, setImgErr] = useState(false);
  const [justPopped, setJustPopped] = useState(false);
  const hydrated = useHydrated();
  const demoHref = useDemoHref();
  const { currentUserId, likedRestaurantIds, toggleLikeRestaurant } =
    useSifarishStore();

  const liked =
    hydrated && (likedRestaurantIds?.[currentUserId] ?? []).includes(restaurant.id);

  const handleToggleLike = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const nowLiked = toggleLikeRestaurant(restaurant.id);
    if (nowLiked) {
      setJustPopped(true);
      setTimeout(() => setJustPopped(false), 260);
    }
  };

  const etaRange = `${Math.max(15, Math.round(14 + restaurant.distanceKm * 6))}–${Math.max(25, Math.round(22 + restaurant.distanceKm * 7))} mins`;

  const primaryOffer =
    offerText ??
    (actionBadge === "delivery"
      ? `${etaRange} · Free delivery`
      : restaurant.deals[0]?.title ?? restaurant.costForTwo);

  const miniOffer =
    offerText ??
    (actionBadge === "delivery"
      ? etaRange
      : restaurant.deals[0]?.coverCharge === 0
        ? `${restaurant.deals[0].discountPercentage}% off · Free`
        : restaurant.deals[0]?.title ?? restaurant.costForTwo);

  const countLabel =
    actionBadge === "delivery"
      ? `${studentsThisMonth} ordered`
      : `${studentsThisMonth} diners`;

  const displayRating = avgFriendRating ?? restaurant.avgRating;

  if (variant === "mini-portrait") {
    return (
      <Link
        href={href}
        className={`group block w-[134px] shrink-0 overflow-hidden rounded-[18px] transition-transform active:scale-[0.98] ${
          dark ? "bg-[#0d0f12]" : "bg-white"
        }`}
      >
        <div
          className={`relative h-[132px] w-full overflow-hidden rounded-[18px] ${
            dark ? "bg-[#181b20]" : "bg-surface"
          }`}
        >
          {!imgErr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={restaurant.imageUrl}
              alt={restaurant.name}
              onError={() => setImgErr(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center text-[28px] ${
                dark
                  ? "bg-[#1c2026] text-white/40"
                  : "bg-gradient-to-br from-[#3b1764]/15 via-[#832a6c]/15 to-[#e15759]/20"
              }`}
            >
              🍽️
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
            style={{
              background:
                "linear-gradient(to top, rgba(2,6,12,0.84) 0%, rgba(2,6,12,0) 100%)",
            }}
          />

          <div
            className={`absolute top-2 left-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black shadow-sm ${
              dark ? "bg-[#1ba672] text-white" : "bg-white/95 text-ink"
            }`}
          >
            <Star
              className={`h-2.5 w-2.5 ${
                dark
                  ? "fill-white text-white"
                  : "fill-action-green text-action-green"
              }`}
            />
            <span>{displayRating.toFixed(1)}</span>
          </div>

          <button
            type="button"
            aria-label={liked ? `Unlike ${restaurant.name}` : `Like ${restaurant.name}`}
            aria-pressed={liked}
            onClick={handleToggleLike}
            className={`absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-[3px] transition-transform ${
              justPopped ? "scale-125" : "active:scale-90"
            } ${
              liked
                ? "bg-white/95 text-[#f43f5e] shadow-sm"
                : "bg-black/40 text-white hover:bg-black/55"
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 transition-colors ${
                liked ? "fill-[#f43f5e] text-[#f43f5e]" : ""
              }`}
            />
          </button>

          <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1">
            <span className="truncate text-[10.5px] font-black text-white">
              {miniOffer}
            </span>
          </div>
        </div>

        <div className="px-0.5 pt-2">
          <p
            className={`truncate text-[12.5px] font-extrabold leading-tight ${
              dark ? "text-white" : "text-ink"
            }`}
          >
            {restaurant.name}
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            {ratings.length > 0 ? (
              <>
                <AvatarStack ratings={ratings} dark={dark} />
                <span
                  className={`truncate text-[10.5px] font-semibold ${
                    dark ? "text-white/60" : "text-muted"
                  }`}
                >
                  {ratings.length === 1
                    ? ratings[0].user.name
                    : `${ratings.length} friends`}
                </span>
              </>
            ) : (
              <span
                className={`inline-flex items-center gap-1 truncate text-[10.5px] font-semibold ${
                  dark ? "text-white/55" : "text-muted"
                }`}
              >
                <Users
                  className={`h-3 w-3 ${
                    dark ? "text-[#f47b86]" : "text-swiggy-orange"
                  }`}
                />
                {actionBadge === "delivery"
                  ? `${studentsThisMonth ?? 18}+ ordered`
                  : `${studentsThisMonth ?? 18}+ diners`}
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
      className={`group block overflow-hidden rounded-[22px] transition-transform active:scale-[0.99] ${
        dark
          ? "border border-[#7b2a6e]/40 bg-[#171320] shadow-[0_6px_22px_rgba(43,19,95,0.28)]"
          : "bg-white shadow-[0_3px_14px_rgba(2,6,12,0.06)]"
      }`}
    >
      <div
        className={`relative h-[176px] w-full overflow-hidden ${
          dark ? "bg-[#111418]" : "bg-surface"
        }`}
      >
        {!imgErr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            onError={() => setImgErr(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center text-[42px] ${
              dark ? "bg-[#1c2026]" : "bg-surface"
            }`}
          >
            🍽️
          </div>
        )}

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
          style={{
            background:
              "linear-gradient(to top, rgba(2,6,12,0.84) 0%, rgba(2,6,12,0) 100%)",
          }}
        />

        {/* Top-left context pills (no redundant ORDER ONLINE badge in delivery mode) */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pr-12">
          {groupMatch && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-black shadow-sm backdrop-blur-sm ${
                groupMatch.kind === "everyone_loved"
                  ? "bg-[#1ba672] text-white"
                  : groupMatch.kind === "try_together"
                    ? "bg-[#6e2170]/90 text-[#fde047]"
                    : "bg-[#111318]/85 text-[#f47b86]"
              }`}
            >
              <Sparkles className="h-2.5 w-2.5" />
              {groupMatch.headline}
            </span>
          )}
          {!groupMatch && actionBadge === "dineout" && restaurant.deals[0] && (
            <span className="rounded-full bg-[#1ba672] px-2.5 py-1 text-[10px] font-black text-white shadow-sm">
              {restaurant.deals[0].coverCharge === 0
                ? "FREE BOOKING"
                : restaurant.deals[0].title.slice(0, 18)}
            </span>
          )}
          {studentsThisMonth ? (
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-[2px]">
              {countLabel}
            </span>
          ) : null}
        </div>

        {/* Working Like (heart) button — bookmark removed */}
        <button
          type="button"
          aria-label={liked ? `Unlike ${restaurant.name}` : `Like ${restaurant.name}`}
          aria-pressed={liked}
          onClick={handleToggleLike}
          className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-[4px] transition-transform ${
            justPopped ? "scale-125" : "active:scale-90"
          } ${
            liked
              ? "bg-white/95 text-[#f43f5e] shadow-md"
              : "bg-black/45 text-white hover:bg-black/60"
          }`}
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              liked ? "fill-[#f43f5e] text-[#f43f5e]" : ""
            }`}
          />
        </button>

        {/* Bottom-left friend rating overlay */}
        {ratings.length > 0 && (
          <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/65 py-1 pr-2.5 pl-1.5 text-white backdrop-blur-[4px]">
            <AvatarStack ratings={ratings} dark />
            <span className="text-[11px] font-bold">
              {ratings[0].user.name}
              {ratings.length > 1 ? ` +${ratings.length - 1}` : ""} ·{" "}
              {displayRating.toFixed(1)}★
            </span>
          </div>
        )}

        {/* Swiggy-style bottom-right cutout notch (clean rating only) */}
        <div
          className={`absolute right-0 bottom-0 flex items-center gap-1 rounded-tl-[16px] px-3 pt-2 pb-1 text-[11.5px] font-black ${
            dark ? "bg-[#171320] text-white" : "bg-white text-ink"
          }`}
        >
          <Star
            className={`h-3.5 w-3.5 ${
              dark
                ? "fill-[#4ade80] text-[#4ade80]"
                : "fill-action-green text-action-green"
            }`}
          />
          <span>{restaurant.avgRating.toFixed(1)}</span>
        </div>
      </div>

      <div className="px-3.5 pt-2.5 pb-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3
              className={`truncate text-[16px] font-extrabold tracking-tight ${
                dark ? "text-white" : "text-ink"
              }`}
            >
              {restaurant.name}
            </h3>
            <p
              className={`mt-0.5 truncate text-[12px] font-medium ${
                dark ? "text-white/60" : "text-muted"
              }`}
            >
              {restaurant.distanceKm.toFixed(1)} km · {restaurant.cuisine.slice(0, 2).join(", ")} ·{" "}
              {restaurant.costForTwo}
            </p>
          </div>
        </div>

        <p
          className={`mt-1.5 truncate text-[11.5px] font-bold ${
            dark ? "text-[#f47b86]" : "text-swiggy-orange"
          }`}
        >
          {primaryOffer}
        </p>

        {/* Rich Circle Proof Bar for Dineout Dark Cards */}
        {dark && actionBadge === "dineout" && ratings.length > 0 && (
          <CircleVerdictBar
            ratings={ratings}
            campusAvg={restaurant.avgRating}
            demoHref={demoHref}
            compact
          />
        )}
      </div>
    </Link>
  );
}
