"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Coins,
  EyeOff,
  GraduationCap,
  Lock,
  ShoppingBag,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { PrivacySheet } from "@/components/PrivacySheet";
import { BuzzingListCards } from "@/components/sifarish/BuzzingListCards";
import { CircleStoryStrip } from "@/components/sifarish/CircleStoryStrip";
import { FeaturedDeck } from "@/components/sifarish/FeaturedDeck";
import { MoodGrid } from "@/components/sifarish/MoodGrid";
import { SquadPickerSheet } from "@/components/sifarish/SquadPickerSheet";
import { SifarishCard } from "@/components/swiggy/SifarishCard";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { getRestaurantById, getUserById } from "@/lib/data";
import {
  buildCollegeFeed,
  buildFreshBuzzingLists,
  buildFriendsFeed,
  getCircleStoryEntries,
  resolveUserProfile,
  restaurantMatchesMood,
  scoreGroupMatch,
} from "@/lib/feed";
import type { MoodId } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import { getPointsBalance } from "@/lib/points";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import type { Restaurant, User } from "@/lib/types";

type SifarishMode = "dineout" | "delivery";

function parseCost(costForTwo: string): number {
  const digits = costForTwo.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 9999;
}

const QUICK_CRAVINGS = [
  { id: "north", label: "North Indian", match: /north indian|mughlai|tandoor/, emoji: "🍛" },
  { id: "biryani", label: "Biryani", match: /biryani|hyderabadi|arabian/, emoji: "🥘" },
  { id: "chinese", label: "Chinese", match: /chinese|asian|noodle|momos/, emoji: "🍜" },
  { id: "desserts", label: "Desserts", match: /dessert|bakery|cake|ice cream|shake/, emoji: "🍰" },
  { id: "cafe", label: "Café", match: /cafe|coffee|continental/, emoji: "☕" },
];

const FILTER_CHIPS = [
  { id: "all", label: "All" },
  { id: "friends", label: "Friends" },
  { id: "liked", label: "Liked" },
  { id: "free", label: "Free booking" },
  { id: "under600", label: "Under ₹600" },
  { id: "top", label: "4.0+" },
];

function matchesFilter(restaurant: Restaurant, filterId: string): boolean {
  if (filterId === "free") {
    return restaurant.deals.some((d) => d.coverCharge === 0);
  }
  if (filterId === "under600") {
    return parseCost(restaurant.costForTwo) <= 600;
  }
  if (filterId === "top") {
    return restaurant.avgRating >= 4.0;
  }
  return true;
}

function WavyHeaderEdge({ fill }: { fill: string }) {
  return (
    <svg
      viewBox="0 0 390 22"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 -bottom-[1px] h-4 w-full"
    >
      <path
        d="M0,10 C32,24 64,-2 98,10 C132,22 164,-2 198,10 C232,22 264,-2 298,10 C332,22 362,-2 390,10 L390,22 L0,22 Z"
        fill={fill}
      />
    </svg>
  );
}

function SifarishContent() {
  const router = useRouter();
  const hydrated = useHydrated();
  const demoHref = useDemoHref();

  const {
    studentRewardsVerified,
    modeChosen,
    privacy,
    incognitoMode,
    currentUserId,
    viewAsUserId,
    friendIds,
    incomingRequests,
    profileOverrides,
    likedRestaurantIds,
    bookings,
    myRatings,
    pointsLedger,
    verifyStudentRewards,
    chooseAccountMode,
    setIncognitoMode,
  } = useSifarishStore();

  const [mode, setMode] = useState<SifarishMode>("dineout");
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [activeMood, setActiveMood] = useState<MoodId | null>(null);
  const [activeCraving, setActiveCraving] = useState<string | null>(null);
  const [squadOpen, setSquadOpen] = useState(false);
  const [squadIds, setSquadIds] = useState<string[]>([]);

  const isVerified = hydrated && studentRewardsVerified;
  const needsModeChoice = isVerified && hydrated && !modeChosen;
  const isIncognito = hydrated && incognitoMode;
  const isDark = !(!isVerified) && mode === "dineout";
  const viewerId = viewAsUserId ?? currentUserId;

  const me = resolveUserProfile(
    getUserById(hydrated ? currentUserId : "me"),
    hydrated ? profileOverrides[currentUserId] : undefined
  );

  const activeBooking = hydrated
    ? bookings.find((b) => b.status === "confirmed")
    : undefined;
  const activeBookingRest = activeBooking
    ? getRestaurantById(activeBooking.restaurantId)
    : undefined;

  const feedCtx = useMemo(
    () => ({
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

  const friendsFeed = useMemo(() => buildFriendsFeed(feedCtx), [feedCtx]);
  const collegeFeed = useMemo(() => buildCollegeFeed(feedCtx), [feedCtx]);
  const storyEntries = useMemo(() => getCircleStoryEntries(feedCtx), [feedCtx]);

  const squadFriends = useMemo<User[]>(() => {
    if (!hydrated) return [];
    return friendIds
      .map((fid) => resolveUserProfile(getUserById(fid), profileOverrides[fid]))
      .filter((u): u is User => Boolean(u));
  }, [hydrated, friendIds, profileOverrides]);

  const modeMatches = (r: Restaurant) =>
    mode === "delivery" ? r.supportsDelivery : true;

  const circleItems = friendsFeed.filter((item) => modeMatches(item.restaurant));
  const buzzingGroups = useMemo(
    () =>
      mode === "dineout"
        ? buildFreshBuzzingLists(circleItems, collegeFeed, demoHref)
        : [],
    [mode, circleItems, collegeFeed, demoHref]
  );

  const campusSource =
    activeFilter === "friends"
      ? circleItems.map((c) => ({
          restaurant: c.restaurant,
          ratings: c.friendRatings,
          avgFriendRating: c.avgFriendRating,
          studentsThisMonth: c.studentsThisMonth,
        }))
      : collegeFeed
          .filter((item) => modeMatches(item.restaurant))
          .map((c) => {
            const friendMatch = friendsFeed.find(
              (f) => f.restaurant.id === c.restaurant.id
            );
            return {
              restaurant: c.restaurant,
              ratings: friendMatch?.friendRatings ?? c.publicRatings,
              avgFriendRating: friendMatch?.avgFriendRating,
              studentsThisMonth: c.studentsThisMonth,
            };
          });

  const myLikedIds = hydrated ? likedRestaurantIds?.[currentUserId] ?? [] : [];

  const listItems = campusSource
    .filter((item) => {
      if (activeFilter === "liked" && !myLikedIds.includes(item.restaurant.id)) {
        return false;
      }
      if (activeMood && !restaurantMatchesMood(item.restaurant, activeMood)) {
        return false;
      }
      if (activeCraving) {
        const def = QUICK_CRAVINGS.find((q) => q.id === activeCraving);
        if (def && !def.match.test(item.restaurant.cuisine.join(" ").toLowerCase())) {
          return false;
        }
      }
      return matchesFilter(item.restaurant, activeFilter);
    })
    .map((item) => ({
      ...item,
      groupMatch:
        mode === "dineout" && squadIds.length > 0
          ? scoreGroupMatch(item.restaurant.id, squadIds, feedCtx, likedRestaurantIds)
          : null,
    }))
    .sort((a, b) => {
      if (squadIds.length > 0 && a.groupMatch && b.groupMatch) {
        return b.groupMatch.score - a.groupMatch.score;
      }
      return 0;
    });

  const balance = hydrated ? getPointsBalance(pointsLedger) : 0;
  const reqCount = hydrated ? incomingRequests.length : 0;
  const showGate = hydrated && !studentRewardsVerified;

  const headerBg = isIncognito
    ? "linear-gradient(180deg, #140f21 0%, #241933 60%, #17131e 100%)"
    : isDark && !showGate
      ? "linear-gradient(180deg, #24104e 0%, #5c1c66 52%, #be4056 100%)"
      : "linear-gradient(180deg, #2b135f 0%, #6e2170 50%, #d64e5a 100%)";

  const surfaceFill = isDark && !showGate ? "#0d0f12" : "#ffffff";

  const getCardHref = (restaurantId: string) =>
    demoHref(
      mode === "delivery"
        ? `/restaurant-menu/${restaurantId}`
        : `/restaurant/${restaurantId}`
    );

  const visibleChips =
    mode === "delivery"
      ? FILTER_CHIPS.filter((c) => c.id !== "free")
      : FILTER_CHIPS;

  return (
    <div
      className={`relative flex h-full flex-col transition-colors duration-200 ${
        isDark && !showGate ? "bg-[#0d0f12] text-white" : "bg-white text-ink"
      }`}
    >
      <div
        className={`flex-1 overflow-y-auto no-scrollbar ${
          activeBooking && mode === "dineout" && !showGate ? "pb-24" : "pb-8"
        }`}
      >
        {/* Header with single tagline, top Incognito toggle, and landing-only request bubble */}
        <header
          style={{ background: headerBg }}
          className="relative px-4 pt-3 pb-7 text-white transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                aria-label="Back"
                onClick={() => router.back()}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-[18px] font-black leading-tight tracking-tight">
                  Sifarish
                </h1>
                <p className="truncate text-[10px] font-medium text-white/80">
                  VIT Vellore
                </p>
              </div>
            </div>

            {isVerified && (
              <div className="flex shrink-0 items-center gap-1.5">
                {/* Incognito session toggle right on top */}
                <button
                  type="button"
                  aria-pressed={isIncognito}
                  aria-label="Toggle Incognito mode"
                  onClick={() => setIncognitoMode(!isIncognito)}
                  className={`inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[10.5px] font-extrabold transition-colors ${
                    isIncognito
                      ? "bg-[#fde047] text-[#111317] shadow-sm"
                      : "bg-black/25 text-white/90 hover:bg-black/35"
                  }`}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>{isIncognito ? "ON" : ""}</span>
                </button>

                <Link
                  href={demoHref("/sifarish/profile?tab=points")}
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-black/25 px-2.5 text-[11px] font-extrabold text-white backdrop-blur-[2px]"
                >
                  <Coins className="h-3.5 w-3.5 text-[#fde047]" />
                  <span>{balance}</span>
                </Link>

                {/* Single friend-request notification bubble lives ONLY here on /sifarish */}
                <Link
                  href={demoHref("/sifarish/profile")}
                  aria-label="Open Sifarish profile"
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/75 bg-white/15 shadow-xs"
                >
                  <UserAvatar user={me} size="sm" className="h-7 w-7" />
                  {reqCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#fde047] px-1 text-[9px] font-black text-ink">
                      {reqCount}
                    </span>
                  )}
                </Link>
              </div>
            )}
          </div>

          {isIncognito && (
            <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-[11px] font-bold text-[#fde047]">
              <EyeOff className="h-3.5 w-3.5 shrink-0" />
              <span>Incognito on · Activity stays hidden</span>
            </div>
          )}

          {viewAsUserId && (
            <div className="mt-2 rounded-xl bg-black/30 px-3 py-1.5 text-[11px] font-bold text-white">
              Viewing as {viewAsUserId === "riya" ? "Riya" : viewAsUserId}
            </div>
          )}

          {/* One standard, memorable Sifarish tagline */}
          {!showGate && (
            <div className="mt-4 pb-1">
              <p className="text-[22px] font-black leading-tight tracking-tight text-white">
                Word of mouth, verified.
              </p>
            </div>
          )}

          <WavyHeaderEdge fill={surfaceFill} />
        </header>

        {/* Student Rewards Unlock Gate (starts unverified) */}
        {showGate ? (
          <div className="px-4 pt-5 pb-8">
            <div className="rounded-[24px] border border-line bg-white p-5 text-center shadow-[0_6px_24px_rgba(43,19,95,0.08)]">
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #2b135f 0%, #6e2170 55%, #d64e5a 100%)",
                }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-md"
              >
                <GraduationCap className="h-8 w-8" />
              </div>

              <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-swiggy-soft px-2.5 py-0.5 text-[10.5px] font-extrabold text-swiggy-orange">
                <Lock className="h-3 w-3" />
                Swiggy Student Rewards
              </span>

              <h2 className="mt-2.5 text-[20px] font-black leading-tight text-ink">
                Word of mouth, verified.
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                Verify your @vitstudent.ac.in email to see where your friends eat and unlock campus perks.
              </p>

              <div className="mt-4 space-y-2 rounded-2xl bg-surface p-3 text-left text-[11.5px] font-semibold text-ink-soft">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-action-green" />
                  <span>Public, Private, and Incognito modes</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-action-green" />
                  <span>Ratings only from verified visits</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-action-green" />
                  <span>+10 pts per rating (max 5 per week)</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => verifyStudentRewards()}
                className="mt-5 w-full rounded-[14px] bg-swiggy-orange py-3.5 text-[13.5px] font-extrabold text-white shadow-sm transition-colors hover:bg-swiggy-hover"
              >
                Verify VIT Student ID
              </button>

              <Link
                href="/student-rewards"
                className="mt-3 inline-block text-[11.5px] font-bold text-[#6e2170]"
              >
                View all Student Rewards benefits ›
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4 pt-2.5">
            {/* Top Dineout (dark) | Order Online (light) Mode Switcher */}
            <div className="px-4">
              <div
                className={`grid grid-cols-2 gap-1 rounded-2xl p-1 ${
                  isDark ? "bg-[#181b20]" : "bg-[#f2f3f5]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMode("dineout");
                    setActiveFilter("all");
                    setActiveMood(null);
                    setActiveCraving(null);
                  }}
                  style={
                    mode === "dineout"
                      ? {
                          background:
                            "linear-gradient(135deg, #5e1d67 0%, #c84558 100%)",
                        }
                      : undefined
                  }
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[12px] font-extrabold transition-all ${
                    mode === "dineout"
                      ? "text-white shadow-sm"
                      : isDark
                        ? "text-white/60"
                        : "text-muted hover:text-ink"
                  }`}
                >
                  <UtensilsCrossed className="h-3.5 w-3.5" />
                  Dineout
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("delivery");
                    setActiveFilter("all");
                    setActiveMood(null);
                    setActiveCraving(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[12px] font-extrabold transition-all ${
                    mode === "delivery"
                      ? "bg-swiggy-orange text-white shadow-sm"
                      : isDark
                        ? "text-white/60 hover:text-white"
                        : "text-muted hover:text-ink"
                  }`}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Order Online
                </button>
              </div>
            </div>

            {/* Dineout: Circle Activity Rings + Stacked Depth Deck + Mood Grid + Buzzing Lists */}
            {mode === "dineout" ? (
              <>
                <CircleStoryStrip entries={storyEntries} demoHref={demoHref} />

                {circleItems.length === 0 ? (
                  <div className="mx-4 rounded-2xl border border-dashed border-white/15 bg-[#181b20] p-4 text-center">
                    <p className="text-[13px] font-extrabold text-white">
                      No friend picks yet
                    </p>
                    <p className="mt-1 text-[11.5px] text-white/60">
                      Add friends to unlock Circle Proof &amp; featured picks.
                    </p>
                    <Link
                      href={demoHref("/sifarish/profile?tab=friends")}
                      style={{
                        background:
                          "linear-gradient(135deg, #5e1d67 0%, #c84558 100%)",
                      }}
                      className="mt-3 inline-block rounded-full px-4 py-1.5 text-[11px] font-bold text-white"
                    >
                      Add friends
                    </Link>
                  </div>
                ) : (
                  <FeaturedDeck items={circleItems} demoHref={demoHref} />
                )}

                <BuzzingListCards groups={buzzingGroups} demoHref={demoHref} />

                {/* Mood picker sits right above the filter chips & restaurant list */}
                <MoodGrid
                  activeMood={activeMood}
                  onSelectMood={(m) => {
                    setActiveMood(m);
                    setActiveCraving(null);
                  }}
                  circleItems={circleItems}
                />
              </>
            ) : (
              /* Order Online keeps the light-mode mini-portrait circle strip */
              <section>
                <div className="mb-2.5 flex items-center justify-between px-4">
                  <h2 className="text-[13.5px] font-extrabold text-ink">
                    Trending in your circle
                  </h2>
                  <Link
                    href={demoHref(`/sifarish/trending?mode=${mode}&scope=circle`)}
                    className="text-[11.5px] font-bold text-swiggy-orange"
                  >
                    View all ›
                  </Link>
                </div>

                {circleItems.length === 0 ? (
                  <div className="mx-4 rounded-2xl border border-dashed border-line bg-surface p-4 text-center">
                    <p className="text-[13px] font-extrabold text-ink">
                      No friend picks yet
                    </p>
                    <p className="mt-1 text-[11.5px] text-muted">
                      Add friends to see where they eat.
                    </p>
                    <Link
                      href={demoHref("/sifarish/profile?tab=friends")}
                      className="mt-3 inline-block rounded-full bg-swiggy-orange px-4 py-1.5 text-[11px] font-bold text-white"
                    >
                      Add friends
                    </Link>
                  </div>
                ) : (
                  <div className="flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
                    {circleItems.slice(0, 6).map((item) => (
                      <SifarishCard
                        key={item.restaurant.id}
                        variant="mini-portrait"
                        restaurant={item.restaurant}
                        href={getCardHref(item.restaurant.id)}
                        ratings={item.friendRatings}
                        avgFriendRating={item.avgFriendRating}
                        studentsThisMonth={item.studentsThisMonth}
                        dark={false}
                        actionBadge={mode}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Filter Chips + Squad Match Picker (Dineout) */}
            <div className="flex items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
              {mode === "dineout" && (
                <button
                  type="button"
                  onClick={() => setSquadOpen(true)}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-extrabold transition-colors ${
                    squadIds.length > 0
                      ? "border-[#1ba672] bg-[#1ba672]/25 text-[#4ade80]"
                      : "border-[#f47b86]/45 bg-[#6e2170]/25 text-[#ffd1d6]"
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  {squadIds.length > 0 ? `Squad (${squadIds.length})` : "Going with…"}
                </button>
              )}
              {visibleChips.map((chip) => {
                const active = activeFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setActiveFilter(chip.id)}
                    className={`inline-flex h-8 shrink-0 items-center rounded-full border px-3 text-[11.5px] font-bold transition-colors ${
                      active
                        ? isDark
                          ? "border-[#d64e5a] bg-[#6e2170]/35 text-[#ffd1d6]"
                          : "border-ink bg-[#f2f3f5] text-ink"
                        : isDark
                          ? "border-[#6e2170]/35 bg-[#191422] text-white/75"
                          : "border-line bg-white text-ink-soft"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Unified VIT Vellore feed below */}
            <section className="space-y-3.5 px-4">
              <div className="flex items-center justify-between">
                <h2
                  className={`text-[14px] font-extrabold ${
                    isDark ? "text-white" : "text-ink"
                  }`}
                >
                  {squadIds.length > 0 && mode === "dineout"
                    ? "Matched for your squad"
                    : activeMood
                      ? `${activeMood.replace("_", " ")} picks`
                      : activeFilter === "friends"
                        ? "From your circle"
                        : activeFilter === "liked"
                          ? "Your liked spots"
                          : mode === "dineout"
                            ? `${listItems.length} restaurants to explore`
                            : "Popular for delivery"}
                </h2>
                <Link
                  href={demoHref(`/sifarish/trending?mode=${mode}&scope=campus`)}
                  className={`text-[11.5px] font-bold ${
                    isDark ? "text-[#f47b86]" : "text-swiggy-orange"
                  }`}
                >
                  View all ›
                </Link>
              </div>

              {listItems.length > 0 ? (
                listItems.map((item, idx) => (
                  <div key={item.restaurant.id} className="space-y-3.5">
                    <SifarishCard
                      variant="full-vertical"
                      restaurant={item.restaurant}
                      href={getCardHref(item.restaurant.id)}
                      ratings={item.ratings}
                      avgFriendRating={item.avgFriendRating}
                      studentsThisMonth={item.studentsThisMonth}
                      dark={isDark}
                      actionBadge={mode}
                      groupMatch={item.groupMatch}
                    />
                    {/* Quick cravings row tucked mid-feed matching Swiggy Dineout Media (55) */}
                    {mode === "dineout" && idx === 1 && listItems.length >= 3 && (
                      <div className="py-1">
                        <div className="mb-2 flex items-center justify-between">
                          <h3 className="text-[13.5px] font-extrabold text-white">
                            Explore quick cravings
                          </h3>
                          {activeCraving && (
                            <button
                              type="button"
                              onClick={() => setActiveCraving(null)}
                              className="text-[10.5px] font-bold text-[#f47b86]"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                          {QUICK_CRAVINGS.map((craving) => {
                            const selected = activeCraving === craving.id;
                            return (
                              <button
                                key={craving.id}
                                type="button"
                                onClick={() =>
                                  setActiveCraving(selected ? null : craving.id)
                                }
                                className="flex shrink-0 flex-col items-center gap-1.5"
                              >
                                <span
                                  className={`flex h-15 w-15 items-center justify-center rounded-full border-2 text-2xl transition-all ${
                                    selected
                                      ? "border-[#f47b86] bg-[#6e2170]/35"
                                      : "border-white/10 bg-[#181b20]"
                                  }`}
                                >
                                  {craving.emoji}
                                </span>
                                <span
                                  className={`text-[10.5px] font-bold ${
                                    selected ? "text-[#f47b86]" : "text-white/75"
                                  }`}
                                >
                                  {craving.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div
                  className={`rounded-2xl border border-dashed p-5 text-center text-xs ${
                    isDark
                      ? "border-white/15 bg-[#181b20] text-white/60"
                      : "border-line bg-surface text-muted"
                  }`}
                >
                  {activeFilter === "liked" ? (
                    <>
                      <p className={`font-bold ${isDark ? "text-white" : "text-ink"}`}>
                        No liked spots yet
                      </p>
                      <p className="mt-1">
                        Tap the heart on any spot to add it here.
                      </p>
                      <Link
                        href={demoHref("/sifarish/profile?tab=liked")}
                        className={`mt-3 inline-block rounded-full px-4 py-1.5 text-[11px] font-bold text-white ${
                          isDark ? "bg-[#6e2170]" : "bg-swiggy-orange"
                        }`}
                      >
                        View all liked
                      </Link>
                    </>
                  ) : (
                    "No spots match this filter."
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Floating active Dineout booking strip matching Media (42).jpg */}
      {isVerified && mode === "dineout" && activeBooking && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20">
          <Link
            href={demoHref(`/booking/${activeBooking.orderId}`)}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-[#7b2a6e]/45 bg-[#171320] px-3 py-2.5 text-white shadow-[0_8px_28px_rgba(2,6,12,0.55)]"
          >
            {activeBookingRest?.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeBookingRest.imageUrl}
                alt={activeBooking.restaurantName}
                className="h-10 w-10 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-base">
                🍽️
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium text-white/70">
                {activeBooking.restaurantName}
              </p>
              <p className="truncate text-[12.5px] font-extrabold text-white">
                Booked for {activeBooking.reservationDate},{" "}
                {activeBooking.displayTime}
              </p>
            </div>
            <ChevronRight className="h-4.5 w-4.5 shrink-0 text-[#f47b86]" />
          </Link>
        </div>
      )}

      <SquadPickerSheet
        open={squadOpen}
        friends={squadFriends}
        selectedIds={squadIds}
        onToggle={(uid) =>
          setSquadIds((prev) =>
            prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
          )
        }
        onClear={() => setSquadIds([])}
        onClose={() => setSquadOpen(false)}
      />

      <PrivacySheet
        open={needsModeChoice}
        initialChoice={privacy}
        onContinue={(choice) => chooseAccountMode(choice)}
        onCancel={() => chooseAccountMode("private")}
      />
    </div>
  );
}

export default function SifarishPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted">Loading Sifarish...</div>}>
      <SifarishContent />
    </Suspense>
  );
}
