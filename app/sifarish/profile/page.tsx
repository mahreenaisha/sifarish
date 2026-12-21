"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Coins,
  Globe,
  Grid3x3,
  Heart,
  Link2,
  Lock,
  LogOut,
  Pencil,
  RotateCcw,
  Search,
  Settings,
  Share2,
  ShoppingBag,
  Star,
  UserMinus,
  UserPlus,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { EditProfileSheet } from "@/components/EditProfileSheet";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import {
  USERS,
  getRestaurantById,
  getSeedLikesForUser,
  getUserById,
} from "@/lib/data";
import { resolveUserProfile } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import {
  WEEKLY_RATING_CAP,
  countEarnedRatingsInWeek,
  getIsoWeekKey,
  getPointsBalance,
} from "@/lib/points";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";

type ProfileTab = "picks" | "liked" | "friends" | "requests" | "points";

function parseTab(param: string | null): ProfileTab {
  if (
    param === "liked" ||
    param === "friends" ||
    param === "requests" ||
    param === "points"
  ) {
    return param;
  }
  return "picks";
}

function SifarishProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const demoHref = useDemoHref();

  const initialTabParam = searchParams.get("tab");
  const [tab, setTab] = useState<ProfileTab>(parseTab(initialTabParam));
  const [query, setQuery] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mcpConnected, setMcpConnected] = useState(false);
  const [mcpChecking, setMcpChecking] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (initialTabParam) {
      setTab(parseTab(initialTabParam));
    }
  }, [initialTabParam]);

  const {
    currentUserId,
    privacy,
    friendIds,
    incomingRequests,
    sentRequests,
    profileOverrides,
    likedRestaurantIds,
    myRatings,
    pointsLedger,
    setPrivacy,
    updateProfile,
    toggleLikeRestaurant,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    sendFriendRequest,
    toggleRatingShared,
    resetDemo,
  } = useSifarishStore();

  useEffect(() => {
    let active = true;
    fetch("/api/auth/status")
      .then((r) => r.json())
      .then((json: { connected?: boolean }) => {
        if (active) setMcpConnected(Boolean(json.connected));
      })
      .catch(() => {
        if (active) setMcpConnected(false);
      })
      .finally(() => {
        if (active) setMcpChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const me = resolveUserProfile(
    getUserById(hydrated ? currentUserId : "me"),
    hydrated ? profileOverrides[currentUserId] : undefined
  );

  const myPicks = useMemo(() => {
    if (!hydrated) return [];
    return myRatings
      .filter((r) => r.userId === currentUserId)
      .map((r) => ({ visit: r, restaurant: getRestaurantById(r.restaurantId) }))
      .filter(
        (
          x
        ): x is {
          visit: (typeof myRatings)[number];
          restaurant: NonNullable<ReturnType<typeof getRestaurantById>>;
        } => Boolean(x.restaurant)
      );
  }, [hydrated, myRatings, currentUserId]);

  const likedRestaurants = useMemo(() => {
    if (!hydrated) return [];
    const ids = likedRestaurantIds?.[currentUserId] ?? [];
    return ids
      .map((rid) => {
        const restaurant = getRestaurantById(rid);
        if (!restaurant) return null;
        const friendsWhoLiked = friendIds
          .filter((fid) => getSeedLikesForUser(fid).includes(rid))
          .map((fid) => resolveUserProfile(getUserById(fid), profileOverrides[fid]))
          .filter((u): u is NonNullable<typeof u> => Boolean(u));
        return { restaurant, friendsWhoLiked };
      })
      .filter(
        (
          x
        ): x is {
          restaurant: NonNullable<ReturnType<typeof getRestaurantById>>;
          friendsWhoLiked: NonNullable<ReturnType<typeof resolveUserProfile>>[];
        } => Boolean(x)
      );
  }, [hydrated, likedRestaurantIds, currentUserId, friendIds, profileOverrides]);

  const activeFriends = useMemo(
    () =>
      (hydrated ? friendIds : [])
        .map((id) => resolveUserProfile(getUserById(id), profileOverrides[id]))
        .filter((u): u is NonNullable<typeof u> => Boolean(u)),
    [hydrated, friendIds, profileOverrides]
  );

  const pendingUsers = useMemo(
    () =>
      (hydrated ? incomingRequests : [])
        .map((id) => resolveUserProfile(getUserById(id), profileOverrides[id]))
        .filter((u): u is NonNullable<typeof u> => Boolean(u)),
    [hydrated, incomingRequests, profileOverrides]
  );

  const suggestions = useMemo(() => {
    if (!hydrated) return [];
    const excluded = new Set([currentUserId, ...friendIds, ...incomingRequests]);
    const q = query.trim().toLowerCase();
    return USERS.filter((u) => {
      if (excluded.has(u.id)) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.handle.toLowerCase().includes(q) ||
        (u.branch ?? "").toLowerCase().includes(q)
      );
    });
  }, [hydrated, currentUserId, friendIds, incomingRequests, query]);

  const balance = hydrated ? getPointsBalance(pointsLedger) : 0;
  const weekUsed = hydrated
    ? countEarnedRatingsInWeek(pointsLedger, getIsoWeekKey())
    : 0;

  const handleDisconnect = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMcpConnected(false);
    showToast("Swiggy MCP disconnected");
  };

  const handleShareProfile = async () => {
    const handle = me?.handle ?? "@aanya.vit";
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/sifarish/user/${currentUserId}`
        : `https://sifarish.app/u/${handle.slice(1)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(`Copied ${handle} profile link`);
    } catch {
      showToast(`Share link ready for ${handle}`);
    }
  };

  return (
    <div className="relative flex h-full flex-col bg-white">
      <div className="flex-1 overflow-y-auto pb-8 no-scrollbar">
        {/* Clean Instagram-style Top Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-divider bg-white/95 px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label="Back to Sifarish"
              onClick={() => router.back()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className="truncate text-[15px] font-black tracking-tight text-ink">
              {me?.handle ?? "@aanya.vit"}
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${
                privacy === "public"
                  ? "bg-mint-soft text-action-green"
                  : "bg-[#faf5fc] text-[#6e2170]"
              }`}
            >
              {privacy === "public" ? (
                <Globe className="h-2.5 w-2.5" />
              ) : (
                <Lock className="h-2.5 w-2.5" />
              )}
              {privacy === "public" ? "Public" : "Private"}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab("points")}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-[#faf5fc] px-2.5 text-[11px] font-extrabold text-[#6e2170]"
            >
              <Coins className="h-3.5 w-3.5 text-[#eab308]" />
              <span>{balance}</span>
            </button>
            <button
              type="button"
              aria-label="Profile settings"
              onClick={() => setSettingsOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-surface"
            >
              <Settings className="h-4.5 w-4.5" />
            </button>
          </div>
        </header>

        {toast && (
          <div className="mx-4 mt-3 rounded-xl bg-ink px-3.5 py-2 text-center text-xs font-bold text-white shadow">
            {toast}
          </div>
        )}

        {/* Instagram-style Profile Hero */}
        <section className="px-4 pt-4 pb-3">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              aria-label="Edit profile photo"
              className="relative shrink-0"
            >
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #2b135f 0%, #6e2170 55%, #d64e5a 100%)",
                }}
                className="rounded-full p-[2.5px]"
              >
                <UserAvatar
                  user={me}
                  size="xl"
                  className="border-2 border-white"
                />
              </div>
              <span className="absolute right-0 bottom-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#6e2170] text-white shadow-sm">
                <Pencil className="h-3 w-3" />
              </span>
            </button>

            <div className="grid flex-1 grid-cols-3 text-center">
              <button type="button" onClick={() => setTab("picks")}>
                <p className="text-[18px] font-black leading-none text-ink">
                  {myPicks.length}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-muted">
                  Picks
                </p>
              </button>
              <button type="button" onClick={() => setTab("liked")}>
                <p className="text-[18px] font-black leading-none text-ink">
                  {likedRestaurants.length}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-muted">
                  Liked
                </p>
              </button>
              <button type="button" onClick={() => setTab("friends")}>
                <p className="text-[18px] font-black leading-none text-ink">
                  {activeFriends.length}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-muted">
                  Friends
                </p>
              </button>
            </div>
          </div>

          {/* Name, VIT chip & Bio */}
          <div className="mt-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[15.5px] font-extrabold text-ink">
                {me?.name ?? "Aanya"}
              </h1>
              <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-soft">
                VIT Vellore{me?.branch ? ` · ${me.branch}` : ""}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] leading-snug text-ink-soft">
              {me?.bio || "No bio yet — tap Edit profile to add one."}
            </p>
          </div>

          {/* Balanced Action Buttons */}
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f2f3f5] py-2.5 text-[12.5px] font-extrabold text-ink transition-colors hover:bg-[#e7e9ee]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit profile
            </button>
            <button
              type="button"
              onClick={handleShareProfile}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f2f3f5] py-2.5 text-[12.5px] font-extrabold text-ink transition-colors hover:bg-[#e7e9ee]"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share profile
            </button>
          </div>
        </section>

        {/* Instagram-style 5-Tab Bar: Picks | Liked | Friends | Requests | Points */}
        <div className="sticky top-[52px] z-10 flex border-y border-divider bg-white">
          {(
            [
              { id: "picks", label: "Picks", icon: Grid3x3 },
              { id: "liked", label: "Liked", icon: Heart },
              { id: "friends", label: "Friends", icon: Users },
              {
                id: "requests",
                label: "Requests",
                icon: UserPlus,
                badge: pendingUsers.length,
              },
              { id: "points", label: "Points", icon: Coins },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[9.5px] font-extrabold transition-colors ${
                  active ? "text-[#6e2170]" : "text-muted hover:text-ink"
                }`}
              >
                <span className="relative">
                  <Icon
                    className={`h-4 w-4 ${
                      active && item.id === "liked" ? "fill-[#6e2170]" : ""
                    }`}
                  />
                  {"badge" in item && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#d64e5a] px-0.5 text-[8.5px] font-black text-white">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span>{item.label}</span>
                {active && (
                  <span className="absolute inset-x-1.5 bottom-0 h-[2px] rounded-full bg-[#6e2170]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Bodies */}
        <div className="p-4">
          {/* PICKS TAB */}
          {tab === "picks" && (
            <>
              {myPicks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#6e2170] shadow-xs">
                    <Utensils className="h-5 w-5" />
                  </div>
                  <h2 className="mt-3 text-[14px] font-extrabold text-ink">
                    No rated picks yet
                  </h2>
                  <p className="mt-1 text-[11.5px] text-muted">
                    Book a Dineout table or place an Order Online on Sifarish, then rate it to build your food grid.
                  </p>
                  <Link
                    href={demoHref("/sifarish")}
                    className="mt-4 inline-block rounded-full bg-[#6e2170] px-5 py-2 text-[11.5px] font-bold text-white"
                  >
                    Explore Sifarish
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {myPicks.map(({ visit, restaurant }) => {
                    const pickHref = demoHref(
                      visit.visitType === "delivery"
                        ? `/restaurant-menu/${restaurant.id}`
                        : `/restaurant/${restaurant.id}`
                    );
                    return (
                      <div
                        key={visit.id}
                        className="flex items-center gap-3 rounded-2xl border border-line bg-white p-2.5 shadow-[0_2px_8px_rgba(2,6,12,0.04)]"
                      >
                        <Link
                          href={pickHref}
                          className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={restaurant.imageUrl}
                            alt={restaurant.name}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={pickHref}
                            className="block truncate text-[13px] font-extrabold text-ink"
                          >
                            {restaurant.name}
                          </Link>
                          <div className="mt-1 flex items-center gap-1.5 text-[10.5px]">
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-swiggy-soft px-2 py-0.5 font-extrabold text-swiggy-orange">
                              <Star className="h-2.5 w-2.5 fill-swiggy-orange text-swiggy-orange" />
                              {visit.rating}
                            </span>
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-surface px-2 py-0.5 font-bold text-muted">
                              {visit.visitType === "delivery" ? (
                                <>
                                  <ShoppingBag className="h-2.5 w-2.5" /> Ordered
                                </>
                              ) : (
                                <>
                                  <Utensils className="h-2.5 w-2.5" /> Dineout
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleRatingShared(restaurant.id)}
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            visit.shared
                              ? "bg-mint-soft text-action-green"
                              : "bg-surface text-muted"
                          }`}
                        >
                          {visit.shared ? "Shared" : "Hidden"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* LIKED TAB — Instagram-style 2-column food photo grid */}
          {tab === "liked" && (
            <>
              {likedRestaurants.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#f43f5e] shadow-xs">
                    <Heart className="h-5 w-5" />
                  </div>
                  <h2 className="mt-3 text-[14px] font-extrabold text-ink">
                    No liked spots yet
                  </h2>
                  <p className="mt-1 text-[11.5px] text-muted">
                    Tap the heart on any restaurant card to build your go-to list around VIT.
                  </p>
                  <Link
                    href={demoHref("/sifarish")}
                    className="mt-4 inline-block rounded-full bg-[#6e2170] px-5 py-2 text-[11.5px] font-bold text-white"
                  >
                    Explore Sifarish
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {likedRestaurants.map(({ restaurant, friendsWhoLiked }) => (
                    <div
                      key={restaurant.id}
                      className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_10px_rgba(2,6,12,0.05)]"
                    >
                      <div className="relative h-[126px] w-full overflow-hidden bg-surface">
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
                          aria-label={`Unlike ${restaurant.name}`}
                          onClick={() => {
                            toggleLikeRestaurant(restaurant.id);
                            showToast(`Removed ${restaurant.name} from Liked`);
                          }}
                          className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#f43f5e] shadow-sm active:scale-90"
                        >
                          <Heart className="h-3.5 w-3.5 fill-[#f43f5e]" />
                        </button>
                        <span className="absolute bottom-2 left-2 inline-flex items-center gap-0.5 rounded-full bg-black/65 px-2 py-0.5 text-[9.5px] font-black text-white backdrop-blur-[2px]">
                          <Star className="h-2.5 w-2.5 fill-[#4ade80] text-[#4ade80]" />
                          {restaurant.avgRating.toFixed(1)}
                        </span>
                      </div>

                      <div className="p-2.5">
                        <Link
                          href={demoHref(`/restaurant/${restaurant.id}`)}
                          className="block truncate text-[12.5px] font-extrabold text-ink"
                        >
                          {restaurant.name}
                        </Link>
                        <p className="mt-0.5 truncate text-[10px] font-medium text-muted">
                          {restaurant.cuisine[0]} · {restaurant.distanceKm.toFixed(1)} km
                        </p>

                        {friendsWhoLiked.length > 0 && (
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <div className="flex -space-x-1.5">
                              {friendsWhoLiked.slice(0, 3).map((u) => (
                                <UserAvatar
                                  key={u.id}
                                  user={u}
                                  size="xs"
                                  className="border-[1.5px] border-white"
                                />
                              ))}
                            </div>
                            <span className="truncate text-[9.5px] font-bold text-[#6e2170]">
                              {friendsWhoLiked.length === 1
                                ? `${friendsWhoLiked[0].name} likes`
                                : `${friendsWhoLiked.length} friends like`}
                            </span>
                          </div>
                        )}

                        <div className="mt-2 flex gap-1.5">
                          <Link
                            href={demoHref(`/restaurant/${restaurant.id}/book`)}
                            className="flex-1 rounded-lg bg-[#171320] py-1.5 text-center text-[10px] font-extrabold text-white"
                          >
                            Dineout
                          </Link>
                          {restaurant.supportsDelivery && (
                            <Link
                              href={demoHref(`/restaurant-menu/${restaurant.id}`)}
                              className="flex-1 rounded-lg bg-swiggy-orange py-1.5 text-center text-[10px] font-extrabold text-white"
                            >
                              Order
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* FRIENDS TAB */}
          {tab === "friends" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
                <Search className="h-4 w-4 text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find VIT classmates by name or branch..."
                  className="w-full bg-transparent text-[12.5px] text-ink outline-none placeholder:text-muted"
                />
              </div>

              <section>
                <h2 className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-muted">
                  Your circle ({activeFriends.length})
                </h2>
                {activeFriends.length === 0 ? (
                  <p className="rounded-xl bg-surface p-4 text-center text-xs text-muted">
                    No friends added yet.
                  </p>
                ) : (
                  <div className="divide-y divide-divider rounded-2xl border border-line bg-white px-3">
                    {activeFriends.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between gap-2.5 py-2.5"
                      >
                        <Link
                          href={demoHref(`/sifarish/user/${u.id}`)}
                          className="flex min-w-0 flex-1 items-center gap-2.5"
                        >
                          <UserAvatar user={u} size="md" />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-ink">
                              {u.name}
                            </p>
                            <p className="truncate text-[10.5px] text-muted">
                              {u.handle} · {u.branch ?? "VIT"}
                            </p>
                          </div>
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFriend(u.id)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[10.5px] font-bold text-muted hover:text-rose-600"
                        >
                          <UserMinus className="h-3 w-3" />
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section>
                <h2 className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-muted">
                  Suggested at VIT Vellore
                </h2>
                <div className="divide-y divide-divider rounded-2xl border border-line bg-white px-3">
                  {suggestions.map((u) => {
                    const alreadySent = sentRequests.includes(u.id);
                    return (
                      <div
                        key={u.id}
                        className="flex items-center justify-between gap-2.5 py-2.5"
                      >
                        <Link
                          href={demoHref(`/sifarish/user/${u.id}`)}
                          className="flex min-w-0 flex-1 items-center gap-2.5"
                        >
                          <UserAvatar user={u} size="md" />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-ink">
                              {u.name}
                            </p>
                            <p className="truncate text-[10.5px] text-muted">
                              {u.branch ?? "VIT Vellore"} · {u.privacy}
                            </p>
                          </div>
                        </Link>
                        <button
                          type="button"
                          disabled={alreadySent}
                          onClick={() => sendFriendRequest(u.id)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[10.5px] font-bold ${
                            alreadySent
                              ? "bg-surface text-muted"
                              : "bg-[#6e2170] text-white"
                          }`}
                        >
                          <UserPlus className="h-3 w-3" />
                          {alreadySent ? "Sent" : "Add"}
                        </button>
                      </div>
                    );
                  })}
                  {suggestions.length === 0 && (
                    <p className="py-3 text-center text-xs text-muted">
                      No matching classmates.
                    </p>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* REQUESTS TAB */}
          {tab === "requests" && (
            <section>
              {pendingUsers.length === 0 ? (
                <p className="rounded-2xl bg-surface py-8 text-center text-xs font-medium text-muted">
                  All caught up — no pending requests.
                </p>
              ) : (
                <div className="divide-y divide-divider rounded-2xl border border-line bg-white px-3">
                  {pendingUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-2.5 py-3"
                    >
                      <Link
                        href={demoHref(`/sifarish/user/${u.id}`)}
                        className="flex min-w-0 flex-1 items-center gap-2.5"
                      >
                        <UserAvatar user={u} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-bold text-ink">
                            {u.name}
                          </p>
                          <p className="truncate text-[10.5px] text-muted">
                            {u.handle} · {u.branch ?? "VIT"}
                          </p>
                        </div>
                      </Link>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => acceptFriendRequest(u.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-action-green px-3 py-1.5 text-[11px] font-bold text-white"
                        >
                          <Check className="h-3 w-3" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => declineFriendRequest(u.id)}
                          aria-label={`Decline ${u.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-muted hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* POINTS TAB */}
          {tab === "points" && (
            <div className="space-y-4">
              <section
                style={{
                  background:
                    "linear-gradient(135deg, #2b135f 0%, #6e2170 55%, #d64e5a 100%)",
                }}
                className="rounded-2xl p-4 text-white shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-white/85">
                    Sifarish Points
                  </span>
                  <Coins className="h-5 w-5 text-[#fde047]" />
                </div>
                <p className="mt-1 text-[32px] font-black leading-none">
                  {balance}
                </p>
                <p className="mt-1 text-[11px] text-white/85">
                  Redeem 100 pts for ₹50 off Dineout bookings
                </p>
                <div className="mt-3">
                  <div className="flex justify-between text-[10.5px] font-bold text-white/90">
                    <span>Weekly rating cap</span>
                    <span>
                      {weekUsed}/{WEEKLY_RATING_CAP} used
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-[#fde047] transition-all"
                      style={{
                        width: `${Math.min(100, (weekUsed / WEEKLY_RATING_CAP) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-line bg-white px-3.5 py-2">
                <h2 className="py-2 text-[11.5px] font-extrabold uppercase tracking-wider text-muted">
                  Recent activity
                </h2>
                <div className="divide-y divide-divider">
                  {pointsLedger.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-bold text-ink">
                          {entry.restaurantName}
                        </p>
                        <p className="truncate text-[10.5px] text-muted">
                          {entry.reason}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-[12.5px] font-black ${
                          entry.delta >= 0 ? "text-action-green" : "text-rose-600"
                        }`}
                      >
                        {entry.delta >= 0 ? `+${entry.delta}` : entry.delta}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Sheet */}
      {me && (
        <EditProfileSheet
          open={editOpen}
          user={me}
          privacy={privacy}
          onClose={() => setEditOpen(false)}
          onSave={(patch, nextPrivacy) => {
            updateProfile(patch);
            setPrivacy(nextPrivacy);
            showToast("Profile updated!");
          }}
        />
      )}

      {/* Gear Settings Sheet (MCP connection + Reset demo) */}
      <AnimatePresence>
        {settingsOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center md:absolute">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSettingsOpen(false)}
              className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              className="relative z-10 w-full max-w-[390px] rounded-t-[26px] bg-white p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-extrabold text-ink">
                  Settings
                </h2>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close settings"
                  className="rounded-full p-1.5 text-muted hover:bg-surface"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-2xl border border-line bg-surface p-3.5">
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        mcpConnected
                          ? "bg-mint-soft text-action-green"
                          : "bg-swiggy-soft text-swiggy-orange"
                      }`}
                    >
                      <Link2 className="h-4.5 w-4.5" />
                    </span>
                    <div className="flex-1">
                      <p className="text-[12.5px] font-extrabold text-ink">
                        Swiggy Dineout MCP
                      </p>
                      <p className="text-[11px] text-muted">
                        {mcpChecking
                          ? "Checking session..."
                          : mcpConnected
                            ? "Connected via OAuth 2.1 PKCE"
                            : "Not connected — using Vellore fixtures"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    {!mcpConnected ? (
                      <a
                        href="/api/auth/login?returnTo=/sifarish/profile"
                        className="flex-1 rounded-xl bg-swiggy-orange py-2.5 text-center text-xs font-bold text-white"
                      >
                        Connect Swiggy
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={handleDisconnect}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-white py-2.5 text-xs font-bold text-ink"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Disconnect
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    resetDemo();
                    setSettingsOpen(false);
                    showToast("Demo state reset");
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white py-3 text-xs font-bold text-muted hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset demo state
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SifarishProfilePage() {
  return (
    <Suspense
      fallback={<div className="p-4 text-sm text-muted">Loading profile...</div>}
    >
      <SifarishProfileContent />
    </Suspense>
  );
}
