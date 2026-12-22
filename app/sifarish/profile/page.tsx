"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  CalendarClock,
  Check,
  ChevronRight,
  Coins,
  Eye,
  EyeOff,
  Globe,
  Grid3x3,
  Heart,
  Link2,
  Lock,
  LogOut,
  Pencil,
  ReceiptText,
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
import { USERS, getRestaurantById, getUserById } from "@/lib/data";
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

type ProfileTab = "picks" | "liked" | "orders" | "friends" | "points";
type OrderFilter = "all" | "dineout" | "delivery";

function parseTab(param: string | null): ProfileTab {
  if (param === "liked" || param === "orders" || param === "friends" || param === "points") {
    return param;
  }
  if (param === "requests") return "friends";
  return "picks";
}

function formatShortDate(isoOrDate: string): string {
  const d = new Date(isoOrDate.length === 10 ? `${isoOrDate}T00:00:00` : isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function SifarishProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const demoHref = useDemoHref();

  const initialTabParam = searchParams.get("tab");
  const [tab, setTab] = useState<ProfileTab>(parseTab(initialTabParam));
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("all");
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
    bookings,
    deliveryOrders,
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

  const ratedIds = useMemo(
    () => new Set(myPicks.map((p) => p.restaurant.id)),
    [myPicks]
  );

  const likedRestaurants = useMemo(() => {
    if (!hydrated) return [];
    const ids = likedRestaurantIds?.[currentUserId] ?? [];
    return ids
      .map((rid) => getRestaurantById(rid))
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
  }, [hydrated, likedRestaurantIds, currentUserId]);

  const activeBooking = hydrated
    ? bookings.find((b) => b.status === "confirmed")
    : undefined;

  const activityItems = useMemo(() => {
    if (!hydrated) return [];
    const dineoutItems = bookings.map((b) => ({
      kind: "dineout" as const,
      id: `book-${b.orderId}`,
      sortKey: b.createdAt || b.reservationDate,
      booking: b,
      restaurant: getRestaurantById(b.restaurantId),
    }));
    const deliveryItems = deliveryOrders.map((o) => ({
      kind: "delivery" as const,
      id: `ord-${o.orderId}`,
      sortKey: o.createdAt,
      order: o,
      restaurant: getRestaurantById(o.restaurantId),
    }));
    const merged = [...dineoutItems, ...deliveryItems].sort((a, b) =>
      b.sortKey.localeCompare(a.sortKey)
    );
    if (orderFilter === "all") return merged;
    return merged.filter((item) => item.kind === orderFilter);
  }, [hydrated, bookings, deliveryOrders, orderFilter]);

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
  const totalOrdersCount = hydrated ? bookings.length + deliveryOrders.length : 0;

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
      showToast(`Copied ${handle} link`);
    } catch {
      showToast("Could not copy link");
    }
  };

  return (
    <div className="relative flex h-full flex-col bg-[#f7f7fa]">
      <div className="flex-1 overflow-y-auto pb-10 no-scrollbar">
        {/* Elevated Plum-to-Coral Curved Hero Header */}
        <header
          style={{
            background:
              "linear-gradient(155deg, #24104e 0%, #5c1c66 56%, #c84558 100%)",
          }}
          className="relative px-3.5 pt-3 pb-16 text-white"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                aria-label="Back to Sifarish"
                onClick={() => router.push(demoHref("/sifarish"))}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <span className="truncate text-[14.5px] font-black tracking-tight">
                {me?.handle ?? "@aanya.vit"}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[9.5px] font-bold text-white backdrop-blur-sm">
                {privacy === "public" ? (
                  <Globe className="h-2.5 w-2.5 text-[#86efac]" />
                ) : (
                  <Lock className="h-2.5 w-2.5 text-[#fde047]" />
                )}
                {privacy === "public" ? "Public" : "Private"}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTab("points")}
                className="inline-flex h-8 items-center gap-1 rounded-full bg-black/25 px-2.5 text-[11px] font-extrabold text-white backdrop-blur-sm transition-colors hover:bg-black/35"
              >
                <Coins className="h-3.5 w-3.5 text-[#fde047]" />
                <span className="tabular-nums">{balance}</span>
              </button>
              <button
                type="button"
                aria-label="Profile settings"
                onClick={() => setSettingsOpen(true)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/20"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Overlapping White Profile Card */}
        <section className="relative z-10 -mt-11 mx-3.5 rounded-[26px] border border-white/80 bg-white p-4 shadow-[0_12px_32px_rgba(36,16,78,0.10)]">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              aria-label="Edit profile photo"
              className="relative shrink-0 transition-transform active:scale-95"
            >
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #2b135f 0%, #7e2273 50%, #f05a5b 100%)",
                }}
                className="rounded-full p-[3px] shadow-[0_4px_14px_rgba(110,33,112,0.28)]"
              >
                <UserAvatar
                  user={me}
                  size="xl"
                  className="border-[2.5px] border-white"
                />
              </div>
              <span className="absolute right-0 bottom-0 flex h-6.5 w-6.5 items-center justify-center rounded-full border-2 border-white bg-[#24104e] text-white shadow-sm">
                <Pencil className="h-3 w-3" />
              </span>
            </button>

            <div className="grid flex-1 grid-cols-3 divide-x divide-divider text-center">
              <button
                type="button"
                onClick={() => setTab("picks")}
                className="px-1 transition-opacity hover:opacity-80"
              >
                <p
                  className={`text-[19px] font-black leading-none tabular-nums ${
                    tab === "picks" ? "text-[#6e2170]" : "text-ink"
                  }`}
                >
                  {myPicks.length}
                </p>
                <p className="mt-1.5 text-[10.5px] font-semibold text-muted">
                  Picks
                </p>
              </button>
              <button
                type="button"
                onClick={() => setTab("liked")}
                className="px-1 transition-opacity hover:opacity-80"
              >
                <p
                  className={`text-[19px] font-black leading-none tabular-nums ${
                    tab === "liked" ? "text-[#e11d48]" : "text-ink"
                  }`}
                >
                  {likedRestaurants.length}
                </p>
                <p className="mt-1.5 text-[10.5px] font-semibold text-muted">
                  Liked
                </p>
              </button>
              <button
                type="button"
                onClick={() => setTab("friends")}
                className="px-1 transition-opacity hover:opacity-80"
              >
                <p
                  className={`text-[19px] font-black leading-none tabular-nums ${
                    tab === "friends" ? "text-[#6e2170]" : "text-ink"
                  }`}
                >
                  {activeFriends.length}
                </p>
                <p className="mt-1.5 text-[10.5px] font-semibold text-muted">
                  Friends
                </p>
              </button>
            </div>
          </div>

          <div className="mt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[17px] font-black tracking-tight text-ink">
                {me?.name ?? "Aanya"}
              </h1>
              <span className="rounded-full bg-[#faf5fc] px-2.5 py-0.5 text-[10px] font-extrabold text-[#6e2170]">
                VIT Vellore{me?.branch ? ` · ${me.branch}` : ""}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
              {me?.bio || "No bio yet — tap Edit profile to add one."}
            </p>
          </div>

          {/* Upcoming confirmed booking pill when present */}
          {activeBooking && (
            <Link
              href={demoHref(`/booking/${activeBooking.orderId}`)}
              className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-mint-border bg-mint-soft/80 px-3 py-2 text-left transition-colors hover:bg-mint-soft"
            >
              <div className="flex min-w-0 items-center gap-2">
                <CalendarClock className="h-4 w-4 shrink-0 text-action-green" />
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-extrabold text-[#0f5132]">
                    {activeBooking.restaurantName}
                  </p>
                  <p className="truncate text-[10px] font-semibold text-action-green">
                    {activeBooking.reservationDate} · {activeBooking.displayTime} ·{" "}
                    {activeBooking.guestCount}{" "}
                    {activeBooking.guestCount === 1 ? "guest" : "guests"}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-action-green" />
            </Link>
          )}

          {/* Crisp Dual Action Buttons */}
          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#24104e] py-2.5 text-[12px] font-extrabold text-white shadow-xs transition-transform active:scale-[0.98]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit profile
            </button>
            <button
              type="button"
              onClick={handleShareProfile}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface py-2.5 text-[12px] font-extrabold text-ink transition-colors hover:bg-[#ebedf2]"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
          </div>
        </section>

        {toast && (
          <div className="mx-3.5 mt-3 rounded-xl bg-[#24104e] px-3.5 py-2 text-center text-xs font-bold text-white shadow">
            {toast}
          </div>
        )}

        {/* Segmented Pill Tab Bar: Picks | Liked | Orders | Friends | Points */}
        <div className="sticky top-0 z-20 mt-3.5 bg-[#f7f7fa]/95 px-3.5 py-2 backdrop-blur-md">
          <div className="grid grid-cols-5 gap-1 rounded-2xl border border-line/70 bg-white p-1 shadow-[0_2px_10px_rgba(2,6,12,0.04)]">
            {(
              [
                { id: "picks", label: "Picks", icon: Grid3x3 },
                { id: "liked", label: "Liked", icon: Heart },
                {
                  id: "orders",
                  label: "Orders",
                  icon: ReceiptText,
                  badge: activeBooking ? 1 : 0,
                  badgeTone: "green",
                },
                {
                  id: "friends",
                  label: "Friends",
                  icon: Users,
                  badge: pendingUsers.length,
                  badgeTone: "rose",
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
                  className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[9.5px] font-extrabold transition-all ${
                    active
                      ? "bg-[#24104e] text-white shadow-xs"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <span className="relative">
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        active && item.id === "liked" ? "fill-white" : ""
                      }`}
                    />
                    {"badge" in item && item.badge > 0 && (
                      <span
                        className={`absolute -top-1.5 -right-2.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-0.5 text-[8px] font-black text-white ${
                          item.badgeTone === "green"
                            ? "bg-action-green"
                            : "bg-[#e11d48]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Bodies */}
        <div className="px-3.5 pt-2">
          {/* PICKS TAB */}
          {tab === "picks" && (
            <>
              {myPicks.length === 0 ? (
                <div className="rounded-[24px] border border-dashed border-line bg-white p-7 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#faf5fc] text-[#6e2170]">
                    <Star className="h-5 w-5" />
                  </div>
                  <h2 className="mt-3 text-[14.5px] font-extrabold text-ink">
                    No rated picks yet
                  </h2>
                  <p className="mt-1 text-[11.5px] text-muted">
                    Book a table or place an order, then rate it to build your food log.
                  </p>
                  <Link
                    href={demoHref("/sifarish")}
                    className="mt-4 inline-block rounded-full bg-[#24104e] px-5 py-2 text-[11.5px] font-bold text-white"
                  >
                    Explore Sifarish
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {myPicks.map(({ visit, restaurant }) => {
                    const pickHref = demoHref(
                      visit.visitType === "delivery"
                        ? `/restaurant-menu/${restaurant.id}`
                        : `/restaurant/${restaurant.id}`
                    );
                    return (
                      <div
                        key={visit.id}
                        className="flex items-center gap-3 rounded-2xl border border-line/70 bg-white p-2.5 shadow-[0_3px_12px_rgba(2,6,12,0.04)]"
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
                            className="block truncate text-[13.5px] font-extrabold text-ink"
                          >
                            {restaurant.name}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-swiggy-soft px-2 py-0.5 font-extrabold text-swiggy-orange">
                              <Star className="h-2.5 w-2.5 fill-swiggy-orange text-swiggy-orange" />
                              {visit.rating}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 font-bold text-ink-soft">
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
                            <span className="text-[10px] font-medium text-muted">
                              {formatShortDate(visit.date)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleRatingShared(restaurant.id)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[10px] font-bold transition-colors ${
                            visit.shared
                              ? "bg-mint-soft text-action-green"
                              : "bg-surface text-muted"
                          }`}
                        >
                          {visit.shared ? (
                            <Eye className="h-3 w-3" />
                          ) : (
                            <EyeOff className="h-3 w-3" />
                          )}
                          {visit.shared ? "Shared" : "Hidden"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* LIKED TAB — Polished 2-Column Food Photo Grid */}
          {tab === "liked" && (
            <>
              {likedRestaurants.length === 0 ? (
                <div className="rounded-[24px] border border-dashed border-line bg-white p-7 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-[#e11d48]">
                    <Heart className="h-5 w-5" />
                  </div>
                  <h2 className="mt-3 text-[14.5px] font-extrabold text-ink">
                    No liked spots yet
                  </h2>
                  <p className="mt-1 text-[11.5px] text-muted">
                    Tap the heart on any spot to save your favourites.
                  </p>
                  <Link
                    href={demoHref("/sifarish")}
                    className="mt-4 inline-block rounded-full bg-[#24104e] px-5 py-2 text-[11.5px] font-bold text-white"
                  >
                    Explore Sifarish
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {likedRestaurants.map((restaurant) => (
                    <div
                      key={restaurant.id}
                      className="overflow-hidden rounded-[22px] border border-line/70 bg-white shadow-[0_4px_16px_rgba(2,6,12,0.06)]"
                    >
                      <div className="relative h-[146px] w-full overflow-hidden bg-surface">
                        <Link href={demoHref(`/restaurant/${restaurant.id}`)}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={restaurant.imageUrl}
                            alt={restaurant.name}
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        </Link>
                        <div
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                          style={{
                            background:
                              "linear-gradient(to top, rgba(15,10,25,0.88) 0%, rgba(15,10,25,0) 100%)",
                          }}
                        />
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-0.5 rounded-full bg-black/55 px-2 py-0.5 text-[9.5px] font-black text-white backdrop-blur-sm">
                          <Star className="h-2.5 w-2.5 fill-[#4ade80] text-[#4ade80]" />
                          {restaurant.avgRating.toFixed(1)}
                        </span>
                        <button
                          type="button"
                          aria-label={`Unlike ${restaurant.name}`}
                          onClick={() => {
                            toggleLikeRestaurant(restaurant.id);
                            showToast(`Removed ${restaurant.name}`);
                          }}
                          className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#e11d48] shadow-sm transition-transform active:scale-90"
                        >
                          <Heart className="h-3.5 w-3.5 fill-[#e11d48]" />
                        </button>
                        <Link
                          href={demoHref(`/restaurant/${restaurant.id}`)}
                          className="absolute inset-x-2.5 bottom-2.5"
                        >
                          <p className="truncate text-[13px] font-extrabold leading-tight text-white">
                            {restaurant.name}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] font-medium text-white/80">
                            {restaurant.cuisine[0]} · {restaurant.distanceKm.toFixed(1)} km
                          </p>
                        </Link>
                      </div>

                      <div className="flex gap-1.5 p-2">
                        <Link
                          href={demoHref(`/restaurant/${restaurant.id}/book`)}
                          className="flex-1 rounded-xl bg-[#24104e] py-1.5 text-center text-[10.5px] font-extrabold text-white transition-opacity hover:opacity-90"
                        >
                          Book
                        </Link>
                        {restaurant.supportsDelivery && (
                          <Link
                            href={demoHref(`/restaurant-menu/${restaurant.id}`)}
                            className="flex-1 rounded-xl bg-swiggy-orange py-1.5 text-center text-[10.5px] font-extrabold text-white transition-opacity hover:opacity-90"
                          >
                            Order
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ORDERS TAB — Past & Current Dineout Bookings + Online Orders */}
          {tab === "orders" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: "all", label: `All (${totalOrdersCount})` },
                      { id: "dineout", label: `Dineout (${bookings.length})` },
                      { id: "delivery", label: `Delivery (${deliveryOrders.length})` },
                    ] as const
                  ).map((chip) => {
                    const active = orderFilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setOrderFilter(chip.id)}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                          active
                            ? "bg-[#6e2170] text-white"
                            : "border border-line bg-white text-ink-soft hover:text-ink"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activityItems.length === 0 ? (
                <div className="rounded-[24px] border border-dashed border-line bg-white p-7 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#faf5fc] text-[#6e2170]">
                    <ReceiptText className="h-5 w-5" />
                  </div>
                  <h2 className="mt-3 text-[14.5px] font-extrabold text-ink">
                    {orderFilter === "dineout"
                      ? "No Dineout bookings yet"
                      : orderFilter === "delivery"
                        ? "No online orders yet"
                        : "No bookings or orders yet"}
                  </h2>
                  <p className="mt-1 text-[11.5px] text-muted">
                    Every table booking and delivery order you place shows up here.
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    <Link
                      href={demoHref("/sifarish")}
                      className="rounded-full bg-[#24104e] px-4 py-2 text-[11.5px] font-bold text-white"
                    >
                      Explore Dineout
                    </Link>
                    <Link
                      href={demoHref("/sifarish")}
                      className="rounded-full bg-swiggy-orange px-4 py-2 text-[11.5px] font-bold text-white"
                    >
                      Order Online
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activityItems.map((item) => {
                    if (item.kind === "dineout") {
                      const b = item.booking;
                      const statusStyle =
                        b.status === "cancelled"
                          ? "bg-rose-50 text-rose-600"
                          : b.status === "completed"
                            ? "bg-surface text-ink-soft"
                            : "bg-mint-soft text-action-green";
                      const isRated = ratedIds.has(b.restaurantId);
                      return (
                        <div
                          key={item.id}
                          className="rounded-2xl border border-line/70 bg-white p-3 shadow-[0_3px_12px_rgba(2,6,12,0.04)]"
                        >
                          <Link
                            href={demoHref(`/booking/${b.orderId}`)}
                            className="flex items-center gap-3"
                          >
                            {item.restaurant?.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.restaurant.imageUrl}
                                alt={b.restaurantName}
                                className="h-14 w-14 shrink-0 rounded-xl object-cover"
                              />
                            ) : (
                              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#faf5fc] text-[#6e2170]">
                                <Utensils className="h-5 w-5" />
                              </span>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="truncate text-[13.5px] font-extrabold text-ink">
                                  {b.restaurantName}
                                </p>
                                <span
                                  className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold capitalize ${statusStyle}`}
                                >
                                  {b.status}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-[11px] font-medium text-muted">
                                Dineout · {b.reservationDate} · {b.displayTime} ·{" "}
                                {b.guestCount} {b.guestCount === 1 ? "guest" : "guests"}
                              </p>
                              <p className="mt-0.5 font-mono text-[9.5px] text-subtle">
                                {b.orderId}
                              </p>
                            </div>
                          </Link>

                          {b.status !== "cancelled" && !isRated && (
                            <div className="mt-2.5 flex justify-end border-t border-divider pt-2">
                              <Link
                                href={demoHref(`/booking/${b.orderId}?rate=1`)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#24104e] px-3 py-1 text-[10.5px] font-bold text-white"
                              >
                                <Star className="h-3 w-3 fill-[#fde047] text-[#fde047]" />
                                Rate (+10 pts)
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    }

                    const o = item.order;
                    const isRated = ratedIds.has(o.restaurantId);
                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-line/70 bg-white p-3 shadow-[0_3px_12px_rgba(2,6,12,0.04)]"
                      >
                        <Link
                          href={demoHref(`/restaurant-menu/${o.restaurantId}`)}
                          className="flex items-center gap-3"
                        >
                          {item.restaurant?.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.restaurant.imageUrl}
                              alt={o.restaurantName}
                              className="h-14 w-14 shrink-0 rounded-xl object-cover"
                            />
                          ) : (
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-swiggy-soft text-swiggy-orange">
                              <ShoppingBag className="h-5 w-5" />
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-[13.5px] font-extrabold text-ink">
                                {o.restaurantName}
                              </p>
                              <span className="shrink-0 rounded-full bg-swiggy-soft px-2 py-0.5 text-[9.5px] font-extrabold text-swiggy-orange">
                                Delivered
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[11px] font-medium text-muted">
                              Delivery · {o.itemCount}{" "}
                              {o.itemCount === 1 ? "item" : "items"} · ₹{o.totalRupees} ·{" "}
                              {formatShortDate(o.createdAt)}
                            </p>
                            <p className="mt-0.5 font-mono text-[9.5px] text-subtle">
                              {o.orderId}
                            </p>
                          </div>
                        </Link>

                        {!isRated && (
                          <div className="mt-2.5 flex justify-end border-t border-divider pt-2">
                            <Link
                              href={demoHref(`/restaurant-menu/${o.restaurantId}?rate=1`)}
                              className="inline-flex items-center gap-1 rounded-full bg-swiggy-orange px-3 py-1 text-[10.5px] font-bold text-white"
                            >
                              <Star className="h-3 w-3 fill-white text-white" />
                              Rate (+10 pts)
                            </Link>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* FRIENDS TAB (includes Pending Requests card right on top) */}
          {tab === "friends" && (
            <div className="space-y-4">
              {pendingUsers.length > 0 && (
                <section>
                  <h2 className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#e11d48]">
                    Pending requests ({pendingUsers.length})
                  </h2>
                  <div className="divide-y divide-divider rounded-2xl border border-rose-100 bg-white px-3 shadow-[0_3px_12px_rgba(225,29,72,0.06)]">
                    {pendingUsers.map((u) => (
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
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => acceptFriendRequest(u.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-action-green px-3 py-1.5 text-[10.5px] font-bold text-white"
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
                </section>
              )}

              <div className="flex items-center gap-2 rounded-2xl border border-line/70 bg-white px-3.5 py-2.5 shadow-[0_2px_8px_rgba(2,6,12,0.03)]">
                <Search className="h-4 w-4 text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or branch"
                  className="w-full bg-transparent text-[12.5px] text-ink outline-none placeholder:text-muted"
                />
              </div>

              <section>
                <h2 className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-muted">
                  Your circle ({activeFriends.length})
                </h2>
                {activeFriends.length === 0 ? (
                  <p className="rounded-2xl bg-white p-5 text-center text-xs text-muted">
                    No friends yet
                  </p>
                ) : (
                  <div className="divide-y divide-divider rounded-2xl border border-line/70 bg-white px-3 shadow-[0_3px_12px_rgba(2,6,12,0.04)]">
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
                  Classmates you may know
                </h2>
                <div className="divide-y divide-divider rounded-2xl border border-line/70 bg-white px-3 shadow-[0_3px_12px_rgba(2,6,12,0.04)]">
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
                              : "bg-[#24104e] text-white"
                          }`}
                        >
                          <UserPlus className="h-3 w-3" />
                          {alreadySent ? "Sent" : "Add"}
                        </button>
                      </div>
                    );
                  })}
                  {suggestions.length === 0 && (
                    <p className="py-4 text-center text-xs text-muted">
                      No matching classmates.
                    </p>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* POINTS TAB */}
          {tab === "points" && (
            <div className="space-y-3.5">
              <section
                style={{
                  background:
                    "linear-gradient(135deg, #24104e 0%, #5c1c66 56%, #c84558 100%)",
                }}
                className="relative overflow-hidden rounded-[24px] p-5 text-white shadow-[0_10px_28px_rgba(36,16,78,0.22)]"
              >
                <div className="pointer-events-none absolute -top-8 -right-8 h-32 w-32 rounded-full bg-white/10" />
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-white/80">
                    Sifarish Points
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                    <Coins className="h-5 w-5 text-[#fde047]" />
                  </span>
                </div>
                <p className="mt-2 text-[38px] font-black leading-none tabular-nums">
                  {balance}
                </p>
                <p className="mt-1.5 text-[11.5px] text-white/85">
                  100 pts = ₹50 off Dineout bookings
                </p>
                <div className="mt-4">
                  <div className="flex justify-between text-[10.5px] font-bold text-white/90">
                    <span>Weekly limit</span>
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

              <section className="rounded-2xl border border-line/70 bg-white px-3.5 py-2 shadow-[0_3px_12px_rgba(2,6,12,0.04)]">
                <h2 className="py-2 text-[11px] font-extrabold uppercase tracking-wider text-muted">
                  Recent activity
                </h2>
                <div className="divide-y divide-divider">
                  {pointsLedger.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center gap-3 py-2.5"
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          entry.delta >= 0
                            ? "bg-mint-soft text-action-green"
                            : "bg-rose-50 text-rose-600"
                        }`}
                      >
                        {entry.delta >= 0 ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-bold text-ink">
                          {entry.restaurantName}
                        </p>
                        <p className="truncate text-[10.5px] text-muted">
                          {entry.reason}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-[13px] font-black tabular-nums ${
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
            showToast("Profile updated");
          }}
        />
      )}

      {/* Gear Settings Sheet */}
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
                            : "Offline preview · using Vellore data"}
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
                    showToast("Demo reset");
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white py-3 text-xs font-bold text-muted hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset demo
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
