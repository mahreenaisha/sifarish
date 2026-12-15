"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Check,
  EyeOff,
  GraduationCap,
  MapPin,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { OrderSheet } from "@/components/OrderSheet";
import { PrivacySheet } from "@/components/PrivacySheet";
import { RestaurantCard } from "@/components/RestaurantCard";
import { SwipeDeck, type DeckCardEntry } from "@/components/SwipeDeck";
import { RESTAURANTS, getUserById } from "@/lib/data";
import { buildCollegeFeed, buildFriendsFeed } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import type { Restaurant } from "@/lib/types";

function HomeContent() {
  const hydrated = useHydrated();
  const {
    sifarishOn,
    onboardingStep,
    privacy,
    incognito,
    currentUserId,
    viewAsUserId,
    shortlist,
    hidden,
    bookings,
    myRatings,
    setSifarishOn,
    setOnboardingStep,
    chooseInitialPrivacy,
    swipeRight,
    swipeLeft,
    finishDeck,
    dismissShortlist,
  } = useSifarishStore();

  const [orderTarget, setOrderTarget] = useState<Restaurant | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);
  const demoHref = useDemoHref();

  const activeSifarishOn = hydrated ? sifarishOn : false;
  const activeIncognito = hydrated ? incognito : false;
  const activeOnboardingStep = hydrated ? onboardingStep : "idle";
  const activeBookings = hydrated ? bookings : [];
  const viewerId = hydrated ? (viewAsUserId ?? currentUserId) : "me";
  const viewerUser = getUserById(viewerId);
  const isViewingAsOther = hydrated && Boolean(viewAsUserId && viewAsUserId !== currentUserId);

  const friendsFeed = useMemo(
    () =>
      buildFriendsFeed({
        viewerId,
        currentUserId,
        currentUserPrivacy: privacy,
        currentUserIncognito: incognito,
        myRatings,
        hiddenIds: isViewingAsOther ? [] : hidden,
      }),
    [viewerId, currentUserId, privacy, incognito, myRatings, hidden, isViewingAsOther]
  );

  const collegeFeed = useMemo(
    () => buildCollegeFeed(isViewingAsOther ? [] : hidden),
    [hidden, isViewingAsOther]
  );

  const isCollegeFallback = friendsFeed.length < 2;

  const deckCards: DeckCardEntry[] = useMemo(() => {
    if (!isCollegeFallback) {
      return friendsFeed.map((item) => ({ kind: "friends", item }));
    }
    return collegeFeed.map((item) => ({ kind: "college", item }));
  }, [isCollegeFallback, friendsFeed, collegeFeed]);

  const latestBooking = activeBookings[0];

  const handleInvite = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("Join my Sifarish circle on Swiggy Student Rewards!").catch(() => {});
    }
    setInviteCopied(true);
    setTimeout(() => setInviteCopied(false), 2200);
  };

  return (
    <main className="min-h-full bg-surface pb-6">
      {/* Swiggy-style Header */}
      <header className="sticky top-0 z-20 border-b border-line bg-white px-4 pt-4 pb-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0 text-swiggy" />
              <span className="truncate text-base font-extrabold text-ink">VIT Vellore</span>
              <span className="rounded-full bg-swiggy-soft px-2 py-0.5 text-[10px] font-bold text-swiggy">
                Student
              </span>
            </div>
            <p className="pl-5.5 text-xs text-muted">
              Katpadi · {viewerUser?.name ?? "Aanya"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeIncognito && !isViewingAsOther && (
              <Link
                href={demoHref("/settings")}
                className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-white"
              >
                <EyeOff className="h-3 w-3" />
                Incognito
              </Link>
            )}
          </div>
        </div>

        {/* Sifarish Mode Switch */}
        <div className="mt-3 flex items-center justify-between rounded-2xl border border-line bg-surface px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                activeSifarishOn ? "bg-swiggy text-white" : "bg-white text-muted border border-line"
              }`}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold text-ink">Sifarish</span>
                <span className="text-[11px] font-semibold text-muted">
                  {activeSifarishOn ? "Friends' Eats on" : "Off"}
                </span>
              </div>
              <p className="text-[11px] text-muted">
                {activeSifarishOn
                  ? "Restaurants your campus friends visited"
                  : "Turn on to see where friends ate"}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={activeSifarishOn}
            aria-label="Toggle Sifarish mode"
            onClick={() => setSifarishOn(!activeSifarishOn)}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
              activeSifarishOn ? "bg-swiggy" : "bg-[#d6d0ca]"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                activeSifarishOn ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {isViewingAsOther && (
          <div className="mt-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-900">
            Viewing Sifarish feed as <span className="font-extrabold">{viewerUser?.name}</span> (demo view)
          </div>
        )}
      </header>

      <div className="space-y-5 px-4 pt-4">
        {latestBooking && (
          <Link
            href={demoHref(`/booking/${latestBooking.orderId}`)}
            className="flex items-center justify-between rounded-2xl border border-swiggy/30 bg-swiggy-soft/70 px-3.5 py-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CalendarCheck className="h-4 w-4 shrink-0 text-swiggy" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-ink">
                  {latestBooking.restaurantName} · {latestBooking.status === "completed" ? "Visit done" : "Confirmed"}
                </p>
                <p className="text-[11px] text-muted">
                  {latestBooking.reservationDate} at {latestBooking.displayTime} · {latestBooking.guestCount}{" "}
                  {latestBooking.guestCount === 1 ? "guest" : "guests"}
                </p>
              </div>
            </div>
            <span className="shrink-0 text-xs font-bold text-swiggy">
              {latestBooking.status === "completed" ? "Rate →" : "View →"}
            </span>
          </Link>
        )}

        {/* Sifarish Feed Section */}
        {activeSifarishOn && (
          <section aria-label="Friends' Eats feed" className="space-y-3">
            {!isCollegeFallback ? (
              <>
                <div className="flex items-baseline justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-ink">Friends&apos; Eats</h2>
                    <p className="text-xs text-muted">
                      Sorted by latest friend visit, then rating
                    </p>
                  </div>
                  <span className="text-xs font-bold text-swiggy">
                    {friendsFeed.length} spots
                  </span>
                </div>

                <div className="space-y-3">
                  {friendsFeed.map((item) => (
                    <RestaurantCard
                      key={item.restaurant.id}
                      restaurant={item.restaurant}
                      variant="feed"
                      friendRatings={item.friendRatings}
                      onOrderClick={setOrderTarget}
                    />
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="rounded-2xl border border-dashed border-swiggy/40 bg-white p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-swiggy-soft text-swiggy">
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <div className="flex-1">
                      <h2 className="text-sm font-extrabold text-ink">
                        No friend visits yet
                      </h2>
                      <p className="mt-0.5 text-xs text-muted">
                        Showing places students from VIT Vellore visited this month instead.
                      </p>
                      <button
                        type="button"
                        onClick={handleInvite}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-swiggy px-3 py-1.5 text-xs font-bold text-white"
                      >
                        {inviteCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Invite link copied
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-3.5 w-3.5" />
                            Invite friends
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-baseline justify-between pt-1">
                  <h3 className="text-base font-extrabold text-ink">
                    Students from your college visited
                  </h3>
                </div>

                <div className="space-y-3">
                  {collegeFeed.slice(0, 6).map((item) => (
                    <RestaurantCard
                      key={item.restaurant.id}
                      restaurant={item.restaurant}
                      variant="college"
                      studentsThisMonth={item.studentsThisMonth}
                      onOrderClick={setOrderTarget}
                    />
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {/* Standard Swiggy Restaurants Fallback / Below Feed */}
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-extrabold text-ink">
              {activeSifarishOn ? "All Dineout around VIT" : "Popular Dineout near VIT Vellore"}
            </h2>
            <span className="text-xs font-medium text-muted">
              {RESTAURANTS.length} places
            </span>
          </div>

          <div className="space-y-3">
            {RESTAURANTS.map((restaurant) => (
              <RestaurantCard
                key={`all-${restaurant.id}`}
                restaurant={restaurant}
                variant="feed"
                onOrderClick={setOrderTarget}
              />
            ))}
          </div>
        </section>
      </div>

      {/* First-time Privacy Sheet */}
      <PrivacySheet
        open={activeOnboardingStep === "privacy"}
        initialChoice={privacy}
        onContinue={(choice) => chooseInitialPrivacy(choice)}
        onCancel={() => {
          setOnboardingStep("idle");
          setSifarishOn(false);
        }}
      />

      {/* First-time Swipe Deck & Shortlist */}
      {(activeOnboardingStep === "deck" || activeOnboardingStep === "shortlist") && (
        <SwipeDeck
          cards={deckCards}
          shortlistIds={shortlist}
          onSwipeRight={swipeRight}
          onSwipeLeft={swipeLeft}
          onCompleteDeck={finishDeck}
          onDismissShortlist={dismissShortlist}
          mode={activeOnboardingStep}
          onOrderClick={setOrderTarget}
        />
      )}

      <OrderSheet restaurant={orderTarget} onClose={() => setOrderTarget(null)} />
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted">Loading Sifarish...</div>}>
      <HomeContent />
    </Suspense>
  );
}
