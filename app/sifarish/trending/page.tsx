"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Star } from "lucide-react";
import { SifarishCard } from "@/components/swiggy/SifarishCard";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { buildCollegeFeed, buildFriendsFeed } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import type { Restaurant } from "@/lib/types";

function parseCost(costForTwo: string): number {
  const digits = costForTwo.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 9999;
}

const CHIPS = [
  { id: "all", label: "All" },
  { id: "free", label: "Free booking" },
  { id: "under600", label: "Under ₹600" },
  { id: "top", label: "4.0+" },
];

function matches(r: Restaurant, filter: string): boolean {
  if (filter === "free") return r.deals.some((d) => d.coverCharge === 0);
  if (filter === "under600") return parseCost(r.costForTwo) <= 600;
  if (filter === "top") return r.avgRating >= 4.0;
  return true;
}

function TrendingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const demoHref = useDemoHref();

  const mode = searchParams.get("mode") === "delivery" ? "delivery" : "dineout";
  const scope = searchParams.get("scope") === "campus" ? "campus" : "circle";
  const isDark = mode === "dineout";

  const [filter, setFilter] = useState("all");

  const {
    currentUserId,
    viewAsUserId,
    privacy,
    friendIds,
    profileOverrides,
    myRatings,
  } = useSifarishStore();

  const viewerId = viewAsUserId ?? currentUserId;

  const friendsFeed = useMemo(
    () =>
      buildFriendsFeed({
        viewerId,
        currentUserId,
        currentUserPrivacy: privacy,
        myRatings,
        acceptedFriendIds: friendIds,
        profileOverrides,
        visitType: mode,
      }),
    [viewerId, currentUserId, privacy, myRatings, friendIds, profileOverrides, mode]
  );

  const collegeFeed = useMemo(
    () =>
      buildCollegeFeed({
        viewerId,
        currentUserId,
        currentUserPrivacy: privacy,
        myRatings,
        acceptedFriendIds: friendIds,
        profileOverrides,
        visitType: mode,
      }),
    [viewerId, currentUserId, privacy, myRatings, friendIds, profileOverrides, mode]
  );

  const items = useMemo(() => {
    const modeFilter = (r: Restaurant) =>
      mode === "delivery" ? r.supportsDelivery : true;

    const raw =
      scope === "circle"
        ? friendsFeed
            .filter((i) => modeFilter(i.restaurant))
            .map((i) => ({
              restaurant: i.restaurant,
              ratings: i.friendRatings,
              avgFriendRating: i.avgFriendRating,
              studentsThisMonth: i.studentsThisMonth,
            }))
        : collegeFeed
            .filter((i) => modeFilter(i.restaurant))
            .map((i) => {
              const fm = friendsFeed.find((f) => f.restaurant.id === i.restaurant.id);
              return {
                restaurant: i.restaurant,
                ratings: fm?.friendRatings ?? i.publicRatings,
                avgFriendRating: fm?.avgFriendRating,
                studentsThisMonth: i.studentsThisMonth,
              };
            });

    return raw.filter((item) => matches(item.restaurant, filter));
  }, [scope, mode, friendsFeed, collegeFeed, filter]);

  const title =
    scope === "circle"
      ? "Trending in your circle"
      : mode === "dineout"
        ? "Popular around campus"
        : "Popular for delivery";

  const visibleChips =
    mode === "delivery" ? CHIPS.filter((c) => c.id !== "free") : CHIPS;

  return (
    <div
      className={`flex h-full flex-col ${
        isDark ? "bg-[#0d0f12] text-white" : "bg-white text-ink"
      }`}
    >
      <header
        style={{
          background: isDark
            ? "linear-gradient(180deg, #24104e 0%, #5c1c66 55%, #b93e55 100%)"
            : "linear-gradient(180deg, #2b135f 0%, #6e2170 55%, #d64e5a 100%)",
        }}
        className="relative shrink-0 px-4 pt-3 pb-6 text-white"
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Back"
            onClick={() => router.push(demoHref("/sifarish"))}
            className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-[16px] font-black leading-tight">{title}</h1>
            <p className="text-[11px] font-medium text-white/80">
              {mode === "dineout" ? "Dineout" : "Order Online"} ·{" "}
              {hydrated ? `${items.length} spots` : "Loading..."}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
          {visibleChips.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`inline-flex h-7 shrink-0 items-center rounded-full border px-3 text-[11px] font-bold transition-colors ${
                  active
                    ? "border-white bg-white text-[#2b135f]"
                    : "border-white/30 bg-white/12 text-white hover:bg-white/20"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <svg
          viewBox="0 0 390 22"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-[1px] h-4 w-full"
        >
          <path
            d="M0,10 C32,24 64,-2 98,10 C132,22 164,-2 198,10 C232,22 264,-2 298,10 C332,22 362,-2 390,10 L390,22 L0,22 Z"
            fill={isDark ? "#0d0f12" : "#ffffff"}
          />
        </svg>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 pb-10 no-scrollbar">
        {items.length === 0 ? (
          <p
            className={`py-10 text-center text-xs ${
              isDark ? "text-white/55" : "text-muted"
            }`}
          >
            No spots match this filter yet.
          </p>
        ) : (
          items.map((item) => (
            <div key={item.restaurant.id} className="space-y-2">
              <SifarishCard
                variant="full-vertical"
                restaurant={item.restaurant}
                href={demoHref(
                  mode === "delivery"
                    ? `/restaurant-menu/${item.restaurant.id}`
                    : `/restaurant/${item.restaurant.id}`
                )}
                ratings={item.ratings}
                avgFriendRating={item.avgFriendRating}
                studentsThisMonth={item.studentsThisMonth}
                dark={isDark}
                actionBadge={mode}
              />

              {/* Tappable friend pills -> /sifarish/user/[id] */}
              {item.ratings.length > 0 && (
                <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {item.ratings.map((r) => (
                    <Link
                      key={r.user.id}
                      href={demoHref(`/sifarish/user/${r.user.id}`)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border py-1 pr-2.5 pl-1 text-[10.5px] font-bold ${
                        isDark
                          ? "border-white/10 bg-[#181b20] text-white/85"
                          : "border-line bg-surface text-ink"
                      }`}
                    >
                      <UserAvatar user={r.user} size="xs" />
                      <span>{r.user.name}</span>
                      <span
                        className={`inline-flex items-center gap-0.5 ${
                          isDark ? "text-[#fde047]" : "text-swiggy-orange"
                        }`}
                      >
                        <Star className="h-2.5 w-2.5 fill-current" />
                        {r.rating}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function TrendingPage() {
  return (
    <Suspense
      fallback={<div className="p-4 text-sm text-muted">Loading trending...</div>}
    >
      <TrendingContent />
    </Suspense>
  );
}
