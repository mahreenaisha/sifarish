"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Coins,
  GraduationCap,
  Lock,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { PrivacySheet } from "@/components/PrivacySheet";
import { FilterChipBar } from "@/components/swiggy/FilterChipBar";
import { SegmentedToggle } from "@/components/swiggy/SegmentedToggle";
import { SifarishCard } from "@/components/swiggy/SifarishCard";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { getRestaurantById, getUserById } from "@/lib/data";
import { buildCollegeFeed, buildFriendsFeed, resolveUserProfile } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import { getPointsBalance } from "@/lib/points";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import type { Restaurant } from "@/lib/types";

function parseCost(costForTwo: string): number {
  const digits = costForTwo.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 9999;
}

const FILTER_CHIPS = [
  { id: "all", label: "All" },
  { id: "delivery", label: "Order online" },
  { id: "free", label: "Free booking" },
  { id: "under600", label: "Under ₹600" },
  { id: "top", label: "4.0+" },
];

function matchesFilter(restaurant: Restaurant, filterId: string): boolean {
  if (filterId === "delivery") {
    return restaurant.supportsDelivery;
  }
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

function WavyHeaderEdge({ fill = "#ffffff" }: { fill?: string }) {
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
    currentUserId,
    viewAsUserId,
    friendIds,
    incomingRequests,
    profileOverrides,
    bookings,
    myRatings,
    pointsLedger,
    verifyStudentRewards,
    chooseAccountMode,
  } = useSifarishStore();

  const isVerified = hydrated && studentRewardsVerified;
  const needsModeChoice = isVerified && hydrated && !modeChosen;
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

  const friendsFeed = useMemo(
    () =>
      buildFriendsFeed({
        viewerId,
        currentUserId,
        currentUserPrivacy: privacy,
        myRatings,
        acceptedFriendIds: friendIds,
        profileOverrides,
      }),
    [viewerId, currentUserId, privacy, myRatings, friendIds, profileOverrides]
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
      }),
    [viewerId, currentUserId, privacy, myRatings, friendIds, profileOverrides]
  );

  const [manualTab, setManualTab] = useState<"friends" | "campus" | null>(null);
  const activeTab: "friends" | "campus" =
    manualTab ?? (friendsFeed.length > 0 ? "friends" : "campus");
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const balance = hydrated ? getPointsBalance(pointsLedger) : 0;
  const reqCount = hydrated ? incomingRequests.length : 0;

  const filteredFriends = friendsFeed.filter((item) =>
    matchesFilter(item.restaurant, activeFilter)
  );
  const filteredCampus = collegeFeed.filter((item) =>
    matchesFilter(item.restaurant, activeFilter)
  );

  const showGate = hydrated && !studentRewardsVerified;

  return (
    <div className="relative flex h-full flex-col bg-white">
      <div
        className={`flex-1 overflow-y-auto no-scrollbar ${
          activeBooking ? "pb-24" : "pb-8"
        }`}
      >
        {/* Purple-to-coral wavy header matching Student Rewards (Media 27) */}
        <header
          style={{
            background:
              "linear-gradient(180deg, #2b135f 0%, #6e2170 50%, #d64e5a 100%)",
          }}
          className="relative px-4 pt-3 pb-7 text-white"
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
                <p className="truncate text-[10.5px] font-medium text-white/85">
                  VIT Vellore · {privacy === "public" ? "Public" : "Private"}
                </p>
              </div>
            </div>

            {isVerified && (
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={demoHref("/sifarish/profile?tab=points")}
                  className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-extrabold text-white backdrop-blur-[2px]"
                >
                  <Coins className="h-3.5 w-3.5 text-[#fde047]" />
                  <span>{balance}</span>
                </Link>
                <Link
                  href={demoHref("/sifarish/profile")}
                  aria-label="Open Sifarish profile"
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/70 bg-white/15 shadow-xs"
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

          {viewAsUserId && (
            <div className="mt-2.5 rounded-xl bg-black/30 px-3 py-1.5 text-[11px] font-bold text-white">
              Viewing feed as {viewAsUserId === "riya" ? "Riya" : viewAsUserId} (demo)
            </div>
          )}

          {!showGate && (
            <div className="mt-4 pb-1">
              <p className="text-[11px] font-semibold text-white/85">
                Wanna see what your friends are eating?
              </p>
              <h2 className="mt-0.5 text-[22px] font-black leading-tight tracking-tight">
                Friends&apos; Picks
              </h2>
            </div>
          )}

          <WavyHeaderEdge fill="#ffffff" />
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
                Unlock Sifarish for VIT Vellore
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                Verify your college email to see honest star ratings from friends, browse campus picks, and earn Dineout points.
              </p>

              <div className="mt-4 space-y-2 rounded-2xl bg-surface p-3 text-left text-[11.5px] font-semibold text-ink-soft">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-action-green" />
                  <span>Instagram-style Public or Private account</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-action-green" />
                  <span>Only verified Dineout visits show ratings</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-action-green" />
                  <span>+10 pts per rating (up to 5/week)</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => verifyStudentRewards()}
                className="mt-5 w-full rounded-[14px] bg-swiggy-orange py-3.5 text-[13.5px] font-extrabold text-white shadow-sm transition-colors hover:bg-swiggy-hover"
              >
                Verify VIT Student ID (demo)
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
          <div className="space-y-4 pt-3">
            {/* FRIENDS | VIT CAMPUS Toggle */}
            <div className="px-4">
              <SegmentedToggle
                activeId={activeTab}
                onChange={(id) => setManualTab(id as "friends" | "campus")}
                items={[
                  {
                    id: "friends",
                    label: (
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        FRIENDS
                        {friendsFeed.length > 0 && (
                          <span className="rounded-full bg-[#6e2170]/10 px-1.5 py-[1px] text-[9.5px] font-black text-[#6e2170]">
                            {friendsFeed.length}
                          </span>
                        )}
                      </span>
                    ),
                  },
                  {
                    id: "campus",
                    label: (
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5" />
                        VIT CAMPUS
                      </span>
                    ),
                  },
                ]}
              />
            </div>

            {/* Pending Friend Requests Nudge */}
            {reqCount > 0 && (
              <div className="px-4">
                <Link
                  href={demoHref("/sifarish/profile?tab=requests")}
                  className="flex items-center justify-between rounded-2xl border border-[#e7d5ec] bg-[#faf5fc] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#6e2170] text-white">
                      <UserPlus className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[12px] font-extrabold text-ink">
                        {reqCount} friend request{reqCount === 1 ? "" : "s"} waiting
                      </p>
                      <p className="text-[10.5px] text-muted">
                        Tap to accept &amp; unlock more picks
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#6e2170] px-2.5 py-1 text-[10px] font-bold text-white">
                    Review
                  </span>
                </Link>
              </div>
            )}

            {/* Gourmet-style horizontal mini-portrait carousel */}
            <section>
              <div className="mb-2.5 flex items-center justify-between px-4">
                <h3 className="text-[13px] font-extrabold text-ink">
                  {activeTab === "friends"
                    ? "Trending in your circle"
                    : "Most visited at VIT"}
                </h3>
                <Link
                  href={demoHref("/sifarish/profile")}
                  className="text-[11px] font-bold text-[#6e2170]"
                >
                  Manage ›
                </Link>
              </div>

              {activeTab === "friends" && friendsFeed.length === 0 ? (
                <div className="mx-4 rounded-2xl border border-dashed border-line bg-surface p-4 text-center">
                  <p className="text-[13px] font-extrabold text-ink">
                    No friend picks yet
                  </p>
                  <p className="mt-1 text-[11.5px] text-muted">
                    Add VIT classmates or browse what the whole campus loves.
                  </p>
                  <div className="mt-3 flex justify-center gap-2">
                    <Link
                      href={demoHref("/sifarish/profile?tab=friends")}
                      className="rounded-full bg-[#6e2170] px-4 py-1.5 text-[11px] font-bold text-white"
                    >
                      Invite friends
                    </Link>
                    <button
                      type="button"
                      onClick={() => setManualTab("campus")}
                      className="rounded-full border border-line bg-white px-4 py-1.5 text-[11px] font-bold text-ink"
                    >
                      VIT Campus
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
                  {activeTab === "friends"
                    ? friendsFeed.slice(0, 6).map((item) => (
                        <SifarishCard
                          key={item.restaurant.id}
                          variant="mini-portrait"
                          restaurant={item.restaurant}
                          href={demoHref(`/restaurant/${item.restaurant.id}`)}
                          ratings={item.friendRatings}
                          avgFriendRating={item.avgFriendRating}
                          studentsThisMonth={item.studentsThisMonth}
                        />
                      ))
                    : collegeFeed.slice(0, 6).map((item) => (
                        <SifarishCard
                          key={item.restaurant.id}
                          variant="mini-portrait"
                          restaurant={item.restaurant}
                          href={demoHref(`/restaurant/${item.restaurant.id}`)}
                          ratings={item.publicRatings}
                          studentsThisMonth={item.studentsThisMonth}
                        />
                      ))}
                </div>
              )}
            </section>

            {/* Filter Chips */}
            <FilterChipBar
              chips={FILTER_CHIPS.map((c) => ({
                ...c,
                active: activeFilter === c.id,
              }))}
              onToggle={(id) => setActiveFilter(id)}
            />

            {/* Full-width Notched Dineout Cards */}
            <section className="space-y-3.5 px-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-extrabold text-ink">
                  {activeTab === "friends"
                    ? "Recommended by friends"
                    : "Popular across VIT Vellore"}
                </h3>
                <span className="text-[11px] font-semibold text-muted">
                  {(activeTab === "friends" ? filteredFriends : filteredCampus).length}{" "}
                  spots
                </span>
              </div>

              {activeTab === "friends" ? (
                filteredFriends.length > 0 ? (
                  filteredFriends.map((item) => (
                    <SifarishCard
                      key={item.restaurant.id}
                      variant="full-vertical"
                      restaurant={item.restaurant}
                      href={demoHref(`/restaurant/${item.restaurant.id}`)}
                      ratings={item.friendRatings}
                      avgFriendRating={item.avgFriendRating}
                      studentsThisMonth={item.studentsThisMonth}
                    />
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-muted">
                    No spots match this filter yet.
                  </p>
                )
              ) : filteredCampus.length > 0 ? (
                filteredCampus.map((item) => (
                  <SifarishCard
                    key={item.restaurant.id}
                    variant="full-vertical"
                    restaurant={item.restaurant}
                    href={demoHref(`/restaurant/${item.restaurant.id}`)}
                    ratings={item.publicRatings}
                    studentsThisMonth={item.studentsThisMonth}
                  />
                ))
              ) : (
                <p className="py-6 text-center text-xs text-muted">
                  No spots match this filter yet.
                </p>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Floating active Dineout booking strip matching Media (42).jpg */}
      {isVerified && activeBooking && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20">
          <Link
            href={demoHref(`/booking/${activeBooking.orderId}`)}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-[#181b20] px-3 py-2.5 text-white shadow-[0_8px_28px_rgba(2,6,12,0.42)]"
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
                Booked for {activeBooking.reservationDate}, {activeBooking.displayTime}
              </p>
            </div>
            <ChevronRight className="h-4.5 w-4.5 shrink-0 text-[#1ba672]" />
          </Link>
        </div>
      )}

      {/* First-time Public / Private choice right after VIT verification */}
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
