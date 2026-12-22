"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Globe,
  Grid3x3,
  Heart,
  Lock,
  ShoppingBag,
  Star,
  UserMinus,
  UserPlus,
  Utensils,
  X,
} from "lucide-react";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import {
  SEED_VISITS,
  getRestaurantById,
  getSeedLikesForUser,
  getUserById,
} from "@/lib/data";
import { getFriendsOf, resolveUserProfile } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";

function UserProfileContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const hydrated = useHydrated();
  const demoHref = useDemoHref();
  const targetId = params.id;

  const [tab, setTab] = useState<"picks" | "liked">("picks");

  const {
    currentUserId,
    friendIds,
    incomingRequests,
    sentRequests,
    profileOverrides,
    likedRestaurantIds,
    myRatings,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    sendFriendRequest,
    toggleLikeRestaurant,
  } = useSifarishStore();

  const isMe = hydrated && targetId === currentUserId;
  const user = resolveUserProfile(
    getUserById(targetId),
    hydrated ? profileOverrides[targetId] : undefined
  );

  const isFriend = hydrated && friendIds.includes(targetId);
  const isIncoming = hydrated && incomingRequests.includes(targetId);
  const isSent = hydrated && sentRequests.includes(targetId);
  const canViewPicks = Boolean(
    user && (isMe || isFriend || user.privacy === "public")
  );

  const myLikes = useMemo(
    () => (hydrated ? likedRestaurantIds?.[currentUserId] ?? [] : []),
    [hydrated, likedRestaurantIds, currentUserId]
  );

  const friendCount = useMemo(
    () =>
      user
        ? getFriendsOf(user.id, user.id === "me" ? friendIds : undefined).size
        : 0,
    [user, friendIds]
  );

  const picks = useMemo(() => {
    if (!user || !canViewPicks) return [];
    const source = [...myRatings, ...SEED_VISITS].filter(
      (v) => v.userId === user.id && (isMe || v.shared)
    );
    const seen = new Set<string>();
    return source
      .filter((v) => {
        if (seen.has(v.restaurantId)) return false;
        seen.add(v.restaurantId);
        return true;
      })
      .map((visit) => ({
        visit,
        restaurant: getRestaurantById(visit.restaurantId),
      }))
      .filter(
        (
          x
        ): x is {
          visit: (typeof source)[number];
          restaurant: NonNullable<ReturnType<typeof getRestaurantById>>;
        } => Boolean(x.restaurant)
      )
      .sort((a, b) => b.visit.date.localeCompare(a.visit.date));
  }, [user, canViewPicks, myRatings, isMe]);

  const likedSpots = useMemo(() => {
    if (!user || !canViewPicks) return [];
    const ids = isMe ? myLikes : getSeedLikesForUser(user.id);
    return ids
      .map((rid) => getRestaurantById(rid))
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
  }, [user, canViewPicks, isMe, myLikes]);

  if (!user) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-white p-6 text-center">
        <p className="text-sm font-bold text-ink">Profile not found</p>
        <Link
          href={demoHref("/sifarish")}
          className="mt-3 text-sm font-bold text-[#6e2170]"
        >
          Back to Sifarish
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-white">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-divider bg-white/95 px-3.5 py-2.5 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label="Back"
            onClick={() => router.push(demoHref("/sifarish/profile?tab=friends"))}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="truncate text-[15px] font-black tracking-tight text-ink">
            {user.handle}
          </span>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${
              user.privacy === "public"
                ? "bg-mint-soft text-action-green"
                : "bg-[#faf5fc] text-[#6e2170]"
            }`}
          >
            {user.privacy === "public" ? (
              <Globe className="h-2.5 w-2.5" />
            ) : (
              <Lock className="h-2.5 w-2.5" />
            )}
            {user.privacy === "public" ? "Public" : "Private"}
          </span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto pb-10 no-scrollbar">
        <section className="px-4 pt-4 pb-4">
          <div className="flex items-center gap-5">
            <div
              style={{
                background:
                  "linear-gradient(135deg, #2b135f 0%, #6e2170 55%, #d64e5a 100%)",
              }}
              className="shrink-0 rounded-full p-[2.5px]"
            >
              <UserAvatar
                user={user}
                size="xl"
                className="border-2 border-white"
              />
            </div>

            <div className="grid flex-1 grid-cols-3 text-center">
              <button
                type="button"
                disabled={!canViewPicks}
                onClick={() => setTab("picks")}
              >
                <p className="text-[18px] font-black leading-none text-ink">
                  {canViewPicks ? picks.length : "—"}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-muted">
                  Picks
                </p>
              </button>
              <button
                type="button"
                disabled={!canViewPicks}
                onClick={() => setTab("liked")}
              >
                <p className="text-[18px] font-black leading-none text-ink">
                  {canViewPicks ? likedSpots.length : "—"}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-muted">
                  Liked
                </p>
              </button>
              <div>
                <p className="text-[18px] font-black leading-none text-ink">
                  {friendCount}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-muted">
                  Friends
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[15.5px] font-extrabold text-ink">
                {user.name}
              </h1>
              <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-soft">
                VIT Vellore{user.branch ? ` · ${user.branch}` : ""}
              </span>
            </div>
            {user.bio && (
              <p className="mt-1 text-[12.5px] leading-snug text-ink-soft">
                {user.bio}
              </p>
            )}
          </div>

          {/* Relationship Action Button */}
          <div className="mt-3.5">
            {isMe ? (
              <Link
                href={demoHref("/sifarish/profile")}
                className="block rounded-xl bg-[#f2f3f5] py-2.5 text-center text-[12.5px] font-extrabold text-ink"
              >
                Open my profile
              </Link>
            ) : isFriend ? (
              <div className="grid grid-cols-2 gap-2">
                <span className="inline-flex items-center justify-center gap-1 rounded-xl bg-mint-soft py-2.5 text-[12.5px] font-extrabold text-action-green">
                  <Check className="h-3.5 w-3.5" />
                  Friends
                </span>
                <button
                  type="button"
                  onClick={() => removeFriend(user.id)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#f2f3f5] py-2.5 text-[12.5px] font-extrabold text-ink hover:text-rose-600"
                >
                  <UserMinus className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ) : isIncoming ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => acceptFriendRequest(user.id)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-action-green py-2.5 text-[12.5px] font-extrabold text-white"
                >
                  <Check className="h-3.5 w-3.5" />
                  Accept request
                </button>
                <button
                  type="button"
                  onClick={() => declineFriendRequest(user.id)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#f2f3f5] py-2.5 text-[12.5px] font-extrabold text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                  Decline
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={isSent}
                onClick={() => sendFriendRequest(user.id)}
                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-[12.5px] font-extrabold ${
                  isSent
                    ? "bg-[#f2f3f5] text-muted"
                    : "bg-[#6e2170] text-white"
                }`}
              >
                <UserPlus className="h-4 w-4" />
                {isSent ? "Request sent" : "Add friend"}
              </button>
            )}
          </div>
        </section>

        {!canViewPicks ? (
          <div className="border-t border-divider px-4 pt-4">
            <div className="rounded-2xl border border-line bg-surface p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white text-[#6e2170]">
                <Lock className="h-5 w-5" />
              </span>
              <h2 className="mt-3 text-[14.5px] font-extrabold text-ink">
                This account is private
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                Add {user.name} as a friend to see their picks and likes.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Instagram-style Picks | Liked Tabs */}
            <div className="flex border-y border-divider bg-white">
              <button
                type="button"
                onClick={() => setTab("picks")}
                className={`relative flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[11.5px] font-extrabold transition-colors ${
                  tab === "picks" ? "text-[#6e2170]" : "text-muted hover:text-ink"
                }`}
              >
                <Grid3x3 className="h-3.5 w-3.5" />
                Picks ({picks.length})
                {tab === "picks" && (
                  <span className="absolute inset-x-6 bottom-0 h-[2px] rounded-full bg-[#6e2170]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab("liked")}
                className={`relative flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[11.5px] font-extrabold transition-colors ${
                  tab === "liked" ? "text-[#6e2170]" : "text-muted hover:text-ink"
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${tab === "liked" ? "fill-[#6e2170]" : ""}`}
                />
                Liked ({likedSpots.length})
                {tab === "liked" && (
                  <span className="absolute inset-x-6 bottom-0 h-[2px] rounded-full bg-[#6e2170]" />
                )}
              </button>
            </div>

            <div className="p-4">
              {tab === "picks" ? (
                picks.length === 0 ? (
                  <p className="rounded-2xl bg-surface py-6 text-center text-xs text-muted">
                    No shared picks yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {picks.map(({ visit, restaurant }) => (
                      <Link
                        key={visit.id}
                        href={demoHref(
                          visit.visitType === "delivery"
                            ? `/restaurant-menu/${restaurant.id}`
                            : `/restaurant/${restaurant.id}`
                        )}
                        className="flex items-center gap-3 rounded-2xl border border-line bg-white p-2.5 shadow-[0_2px_8px_rgba(2,6,12,0.04)]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={restaurant.imageUrl}
                          alt={restaurant.name}
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-extrabold text-ink">
                            {restaurant.name}
                          </p>
                          <p className="truncate text-[10.5px] text-muted">
                            {restaurant.cuisine.join(" · ")}
                          </p>
                          <div className="mt-1 flex items-center gap-1.5 text-[10px]">
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-swiggy-soft px-2 py-0.5 font-extrabold text-swiggy-orange">
                              <Star className="h-2.5 w-2.5 fill-swiggy-orange text-swiggy-orange" />
                              {visit.rating}
                            </span>
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-surface px-2 py-0.5 font-bold text-muted">
                              {visit.visitType === "delivery" ? (
                                <>
                                  <ShoppingBag className="h-2.5 w-2.5" /> Delivery
                                </>
                              ) : (
                                <>
                                  <Utensils className="h-2.5 w-2.5" /> Dineout
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )
              ) : likedSpots.length === 0 ? (
                <p className="rounded-2xl bg-surface py-6 text-center text-xs text-muted">
                  No liked spots yet.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {likedSpots.map((restaurant) => {
                    const iLikeIt = myLikes.includes(restaurant.id);
                    const isMutual = !isMe && iLikeIt;
                    return (
                      <div
                        key={restaurant.id}
                        className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_10px_rgba(2,6,12,0.05)]"
                      >
                        <div className="relative h-[120px] w-full overflow-hidden bg-surface">
                          <Link href={demoHref(`/restaurant/${restaurant.id}`)}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={restaurant.imageUrl}
                              alt={restaurant.name}
                              className="h-full w-full object-cover"
                            />
                          </Link>
                          <button
                            type="button"
                            aria-label={
                              iLikeIt
                                ? `Unlike ${restaurant.name}`
                                : `Like ${restaurant.name}`
                            }
                            onClick={() => toggleLikeRestaurant(restaurant.id)}
                            className={`absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full shadow-sm active:scale-90 ${
                              iLikeIt
                                ? "bg-white/95 text-[#f43f5e]"
                                : "bg-black/45 text-white"
                            }`}
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${
                                iLikeIt ? "fill-[#f43f5e]" : ""
                              }`}
                            />
                          </button>
                          {isMutual && (
                            <span className="absolute bottom-2 left-2 rounded-full bg-[#6e2170]/90 px-2 py-0.5 text-[9px] font-black text-white backdrop-blur-[2px]">
                              Mutual fav
                            </span>
                          )}
                        </div>
                        <Link
                          href={demoHref(`/restaurant/${restaurant.id}`)}
                          className="block p-2.5"
                        >
                          <p className="truncate text-[12px] font-extrabold text-ink">
                            {restaurant.name}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-muted">
                            ★ {restaurant.avgRating.toFixed(1)} · {restaurant.cuisine[0]}
                          </p>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function UserProfilePage() {
  return (
    <Suspense
      fallback={<div className="p-4 text-sm text-muted">Loading profile...</div>}
    >
      <UserProfileContent />
    </Suspense>
  );
}
