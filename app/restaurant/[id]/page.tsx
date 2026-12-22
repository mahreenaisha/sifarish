"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Heart,
  ImageIcon,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Star,
  Utensils,
  X,
} from "lucide-react";
import { RateSheet } from "@/components/RateSheet";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { RESTAURANTS, getRestaurantById } from "@/lib/data";
import { fetchRestaurantDetails } from "@/lib/dineout-api";
import { getFriendsVisitedForRestaurant } from "@/lib/feed";
import { useDemoHref } from "@/lib/nav";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { canRate, getRateVisitType } from "@/lib/verify";
import type { Restaurant } from "@/lib/types";

type DetailTab = "offers" | "menu" | "photos" | "amenities" | "similar";

const DETAIL_TABS: readonly { id: DetailTab; label: string }[] = [
  { id: "offers", label: "Offers" },
  { id: "menu", label: "Menu" },
  { id: "photos", label: "Photos" },
  { id: "amenities", label: "Amenities" },
  { id: "similar", label: "Similar" },
];

const GALLERY_FALLBACKS = [
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80",
];

function RestaurantContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;
  const demoHref = useDemoHref();
  const hydrated = useHydrated();

  const {
    currentUserId,
    viewAsUserId,
    privacy,
    friendIds,
    profileOverrides,
    likedRestaurantIds,
    bookings,
    deliveryOrders,
    myRatings,
    toggleLikeRestaurant,
  } = useSifarishStore();

  const fallback = getRestaurantById(id);
  const [restaurant, setRestaurant] = useState<Restaurant | undefined>(fallback);
  const [simulated, setSimulated] = useState(true);
  const [loading, setLoading] = useState(true);
  const [failedPhotos, setFailedPhotos] = useState<Set<string>>(() => new Set());
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const heroScrollRef = useRef<HTMLDivElement | null>(null);
  const pageScrollRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<DetailTab, HTMLElement | null>>({
    offers: null,
    menu: null,
    photos: null,
    amenities: null,
    similar: null,
  });
  const scrollLockRef = useRef<number | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>("offers");
  const [offerTab, setOfferTab] = useState<"prebooking" | "walkin">("prebooking");
  const [collapsed, setCollapsed] = useState(false);
  const [rateOpen, setRateOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const scrollToSection = useCallback((tab: DetailTab) => {
    setActiveTab(tab);
    const container = pageScrollRef.current;
    const section = sectionRefs.current[tab];
    if (!container || !section) return;

    if (scrollLockRef.current !== null) {
      window.clearTimeout(scrollLockRef.current);
    }
    scrollLockRef.current = window.setTimeout(() => {
      scrollLockRef.current = null;
    }, 650);

    const stickyOffset = 112; // collapsed header (~53px) + sticky tab bar (~51px) + breathing room
    const targetTop =
      section.getBoundingClientRect().top -
      container.getBoundingClientRect().top +
      container.scrollTop -
      stickyOffset;
    container.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
  }, []);

  const handlePageScroll = useCallback(() => {
    const container = pageScrollRef.current;
    if (!container) return;

    const shouldCollapse = container.scrollTop > 180;
    setCollapsed((prev) => (prev !== shouldCollapse ? shouldCollapse : prev));

    // Skip spy updates briefly during tab-tap smooth scrolling to prevent flicker
    if (scrollLockRef.current !== null) return;

    const containerRect = container.getBoundingClientRect();
    const atBottom =
      container.scrollTop + container.clientHeight >= container.scrollHeight - 24;
    if (atBottom) {
      setActiveTab((prev) => (prev === "similar" ? prev : "similar"));
      return;
    }

    const activationY = containerRect.top + 132;
    let nextTab: DetailTab = "offers";
    for (const { id: tabId } of DETAIL_TABS) {
      const el = sectionRefs.current[tabId];
      if (el && el.getBoundingClientRect().top <= activationY) {
        nextTab = tabId;
      }
    }
    setActiveTab((prev) => (prev !== nextTab ? nextTab : prev));
  }, []);

  useEffect(() => {
    return () => {
      if (scrollLockRef.current !== null) {
        window.clearTimeout(scrollLockRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setActiveTab("offers");
    setCollapsed(false);
    pageScrollRef.current?.scrollTo({ top: 0 });
  }, [id]);

  const photos = useMemo(() => {
    const primary = restaurant?.imageUrl ? [restaurant.imageUrl] : [];
    return Array.from(new Set([...primary, ...GALLERY_FALLBACKS]));
  }, [restaurant?.imageUrl]);

  const scrollToPhoto = useCallback(
    (nextIdx: number) => {
      const clamped = ((nextIdx % photos.length) + photos.length) % photos.length;
      setActivePhotoIdx(clamped);
      const el = heroScrollRef.current;
      if (el) {
        el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
      }
    },
    [photos.length]
  );

  const markPhotoFailed = useCallback((url: string) => {
    setFailedPhotos((prev) => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  }, []);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight")
        setLightboxIdx((i) => (i === null ? null : (i + 1) % photos.length));
      else if (e.key === "ArrowLeft")
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + photos.length) % photos.length
        );
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, photos.length]);

  const liked = hydrated && (likedRestaurantIds?.[currentUserId] ?? []).includes(id);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchRestaurantDetails(id).then((res) => {
      if (!active) return;
      if (res) {
        setRestaurant(res.restaurant);
        setSimulated(res.simulated);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [id]);

  const viewerId = viewAsUserId ?? currentUserId;
  const friendsVisited = useMemo(
    () =>
      getFriendsVisitedForRestaurant(id, {
        viewerId,
        currentUserId,
        currentUserPrivacy: privacy,
        acceptedFriendIds: friendIds,
        profileOverrides,
        myRatings,
        visitType: "dineout",
      }),
    [id, viewerId, currentUserId, privacy, friendIds, profileOverrides, myRatings]
  );

  const similarByCuisine = useMemo(() => {
    const primary = restaurant?.cuisine[0]?.toLowerCase() ?? "";
    const matches = RESTAURANTS.filter(
      (r) =>
        r.id !== id &&
        primary &&
        r.cuisine.some((c) => c.toLowerCase() === primary)
    );
    return matches.length > 0 ? matches : RESTAURANTS.filter((r) => r.id !== id).slice(0, 4);
  }, [id, restaurant?.cuisine]);

  const nearbyPlaces = useMemo(
    () =>
      RESTAURANTS.filter((r) => r.id !== id)
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 4),
    [id]
  );

  const userCanRate = canRate(id, bookings, deliveryOrders);
  const visitType = getRateVisitType(id, bookings, deliveryOrders);
  const myExistingRating = myRatings.find(
    (r) => r.userId === currentUserId && r.restaurantId === id
  );

  if (!restaurant) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#0d0f12] p-6 text-center text-white">
        <p className="text-sm font-bold">Restaurant not found</p>
        <Link
          href={demoHref("/sifarish")}
          className="mt-3 text-sm font-bold text-[#1ba672]"
        >
          Back to Sifarish
        </Link>
      </div>
    );
  }

  const prebookDeals = restaurant.deals.filter(
    (d) => (d.offerCategory ?? "prebooking") === "prebooking"
  );
  const walkinDeals = restaurant.deals.filter(
    (d) => d.offerCategory === "walkin"
  );
  const displayedDeals =
    offerTab === "prebooking"
      ? prebookDeals.length > 0
        ? prebookDeals
        : restaurant.deals
      : walkinDeals.length > 0
        ? walkinDeals
        : restaurant.deals.slice(0, 1);

  return (
    <div className="relative flex h-full flex-col bg-[#0d0f12] text-white">
      {/* Sticky scroll-collapse top bar matching Media (58–62) */}
      <div
        className={`absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 bg-[#0d0f12]/95 px-3.5 py-2.5 backdrop-blur-md transition-all duration-200 ${
          collapsed
            ? "translate-y-0 border-b border-white/10 opacity-100"
            : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            aria-label="Back"
            onClick={() => router.push(demoHref("/sifarish"))}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-[13.5px] font-black leading-tight text-white">
              {restaurant.name}
            </p>
            <p className="truncate text-[10.5px] text-white/55">
              {restaurant.area}, Vellore
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            aria-label={liked ? "Unlike restaurant" : "Like restaurant"}
            onClick={() => {
              const nowLiked = toggleLikeRestaurant(id);
              showToast(nowLiked ? "Saved to Liked" : "Removed from Liked");
            }}
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              liked ? "bg-white text-[#f43f5e]" : "bg-white/10 text-white"
            }`}
          >
            <Heart className={`h-4 w-4 ${liked ? "fill-[#f43f5e]" : ""}`} />
          </button>
          <button
            type="button"
            aria-label="Share restaurant"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href);
                showToast("Link copied");
              } catch {
                showToast("Could not copy link");
              }
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={pageScrollRef}
        onScroll={handlePageScroll}
        className="flex-1 overflow-y-auto pb-36 no-scrollbar"
      >
        {/* Scrollable Hero Image Carousel + Floating Nav */}
        <div className="group relative h-[228px] w-full overflow-hidden bg-[#181b20]">
          <div
            ref={heroScrollRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (el.clientWidth > 0) {
                const idx = Math.round(el.scrollLeft / el.clientWidth);
                if (idx !== activePhotoIdx) {
                  setActivePhotoIdx(Math.max(0, Math.min(photos.length - 1, idx)));
                }
              }
            }}
            className="flex h-full w-full snap-x snap-mandatory overflow-x-auto no-scrollbar"
          >
            {photos.map((url, idx) => (
              <button
                key={url}
                type="button"
                aria-label={`View photo ${idx + 1} of ${photos.length}`}
                onClick={() => setLightboxIdx(idx)}
                className="h-full w-full shrink-0 snap-center cursor-zoom-in focus:outline-none"
              >
                {!failedPhotos.has(url) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={url}
                    alt={`${restaurant.name} photo ${idx + 1}`}
                    onError={() => markPhotoFailed(url)}
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#1c2026] text-white/40">
                    <Utensils className="h-10 w-10" />
                  </div>
                )}
              </button>
            ))}
          </div>

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(13,15,18,0.62) 0%, rgba(13,15,18,0.08) 45%, rgba(13,15,18,0.88) 100%)",
            }}
          />

          {/* Prev / Next arrows for mouse & keyboard navigation */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  scrollToPhoto(activePhotoIdx - 1);
                }}
                className="absolute top-1/2 left-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  scrollToPhoto(activePhotoIdx + 1);
                }}
                className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-3.5 pt-3">
            <button
              type="button"
              aria-label="Back"
              onClick={() => router.push(demoHref("/sifarish"))}
              className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                aria-label={liked ? "Unlike restaurant" : "Like restaurant"}
                aria-pressed={liked}
                onClick={() => {
                  const nowLiked = toggleLikeRestaurant(id);
                  showToast(nowLiked ? "Saved to Liked" : "Removed from Liked");
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-transform active:scale-90 ${
                  liked ? "bg-white/95 text-[#f43f5e]" : "bg-black/55 text-white"
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${liked ? "fill-[#f43f5e] text-[#f43f5e]" : ""}`}
                />
              </button>
              <button
                type="button"
                aria-label="Share restaurant"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    showToast("Link copied");
                  } catch {
                    showToast("Could not copy link");
                  }
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md"
              >
                <Share2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Pagination dots */}
          {photos.length > 1 && (
            <div className="absolute bottom-9 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
              {photos.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  aria-label={`Go to photo ${idx + 1}`}
                  onClick={() => scrollToPhoto(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activePhotoIdx
                      ? "w-4 bg-white"
                      : "w-1.5 bg-white/45 hover:bg-white/75"
                  }`}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => scrollToSection("photos")}
            className="absolute right-3.5 bottom-9 inline-flex items-center gap-1 rounded-lg bg-black/65 px-2 py-1 text-[10.5px] font-bold text-white backdrop-blur-sm hover:bg-black/80"
          >
            <ImageIcon className="h-3 w-3" /> {activePhotoIdx + 1}/{photos.length}
          </button>
        </div>

        {/* Overlapping Dark Summary Card matching Media (31).jpg */}
        <div className="-mt-7 relative z-10 mx-3 rounded-[22px] border border-white/10 bg-[#181b20] p-4 shadow-xl">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0">
              <h1 className="text-[20px] font-black leading-tight text-white">
                {restaurant.name}
              </h1>
              <p className="mt-1 truncate text-[12px] text-white/70">
                {restaurant.distanceKm.toFixed(1)} km · {restaurant.area}, Vellore
              </p>
              <p className="mt-0.5 truncate text-[12px] text-white/60">
                {restaurant.cuisine.join(", ")} | {restaurant.costForTwo}
              </p>
            </div>

            <div className="shrink-0 text-center">
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#1ba672] px-2.5 py-1 text-[12.5px] font-black text-white">
                {restaurant.avgRating.toFixed(1)}
                <Star className="h-3 w-3 fill-white text-white" />
              </span>
              <p className="mt-1 text-[10px] font-medium text-white/55">
                VIT avg
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#111418] px-3 py-1.5 text-[11.5px] font-semibold">
              <span className="text-[#34d399]">Open</span>
              <span className="text-white/70">· {restaurant.timings}</span>
            </span>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open directions"
              onClick={() => showToast("Opening in Google Maps")}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#252a32] text-white/85 hover:bg-[#323945]"
            >
              <Navigation className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              aria-label="Call restaurant"
              onClick={() => showToast(`Calling ${restaurant.name} (demo)`)}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#252a32] text-white/85 hover:bg-[#323945]"
            >
              <Phone className="h-3.5 w-3.5" />
            </button>
            {!loading && (
              <span
                className={`ml-auto rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                  simulated
                    ? "bg-white/8 text-white/55"
                    : "bg-[#1ba672]/20 text-[#4ade80]"
                }`}
              >
                {simulated ? "Local fixture" : "Live MCP"}
              </span>
            )}
          </div>

          {/* Simple clickable friend rating chips */}
          {friendsVisited.length > 0 && (
            <div className="mt-3.5 flex gap-2 overflow-x-auto border-t border-white/10 pt-3 no-scrollbar">
              {friendsVisited.map((item) => (
                <Link
                  key={item.user.id}
                  href={demoHref(`/sifarish/user/${item.user.id}`)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-[#111418] py-1 pr-2.5 pl-1 transition-colors hover:border-white/25"
                >
                  <UserAvatar user={item.user} size="xs" />
                  <span className="text-[11px] font-bold text-white">
                    {item.user.name.split(" ")[0]}
                  </span>
                  <span className="inline-flex items-center text-[11px] font-extrabold text-[#fde047]">
                    {item.rating}★
                  </span>
                </Link>
              ))}
            </div>
          )}

          {userCanRate && (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#1ba672]/35 bg-[#1ba672]/12 px-3 py-2">
              <span className="text-[11px] font-bold text-[#4ade80]">
                {myExistingRating
                  ? `You rated this ${myExistingRating.rating}★`
                  : "Visit verified · Share your score"}
              </span>
              <button
                type="button"
                onClick={() => setRateOpen(true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1ba672] px-2.5 py-1 text-[10.5px] font-extrabold text-white"
              >
                <CheckCircle2 className="h-3 w-3" />
                {myExistingRating ? "Update" : "Rate (+10 pts)"}
              </button>
            </div>
          )}
        </div>

        {toast && (
          <div className="mx-3 mt-3 rounded-xl bg-[#1ba672] px-3.5 py-2 text-center text-xs font-bold text-white">
            {toast}
          </div>
        )}

        {/* Sticky Pill Tabs with scroll-spy matching Swiggy Dineout */}
        <div
          className={`sticky z-20 mt-4 bg-[#0d0f12]/95 px-3 py-2 backdrop-blur-md transition-all ${
            collapsed ? "top-[53px]" : "top-0"
          }`}
        >
          <div className="flex items-center gap-1 rounded-full bg-[#181b20] p-1">
            {DETAIL_TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-current={active ? "true" : undefined}
                  onClick={() => scrollToSection(t.id)}
                  className={`flex-1 rounded-full py-1.5 text-[11px] font-extrabold transition-colors ${
                    active ? "bg-white text-[#0d0f12]" : "text-white/65 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-6 px-3.5 pt-2 pb-6">
          {/* Offers section matching Media (57–58) */}
          <section
            ref={(el) => {
              sectionRefs.current.offers = el;
            }}
            id="section-offers"
            className="space-y-3"
          >
              <h2 className="text-[15px] font-extrabold text-white">
                Offers for you
              </h2>

              <div className="rounded-2xl border border-white/10 bg-[#15181e] p-2.5">
                <div className="grid grid-cols-2 gap-1 rounded-full bg-[#0d0f12] p-1">
                  {(
                    [
                      { id: "prebooking", label: "Pre-booking offers" },
                      { id: "walkin", label: "Walk-in offers" },
                    ] as const
                  ).map((seg) => {
                    const active = offerTab === seg.id;
                    return (
                      <button
                        key={seg.id}
                        type="button"
                        onClick={() => setOfferTab(seg.id)}
                        className={`rounded-full py-1.5 text-[11px] font-extrabold transition-colors ${
                          active
                            ? "bg-white text-[#0d0f12]"
                            : "text-white/60 hover:text-white"
                        }`}
                      >
                        {seg.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 space-y-2">
                  {displayedDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="rounded-xl border border-white/8 bg-[#1b1f27] p-3"
                    >
                      <span className="inline-block rounded-full bg-[#1ba672]/20 px-2 py-0.5 text-[9.5px] font-extrabold text-[#4ade80]">
                        {deal.coverCharge === 0
                          ? "FREE BOOKING"
                          : `₹${deal.coverCharge} prebook`}
                      </span>
                      <p className="mt-1.5 text-[13.5px] font-extrabold text-white">
                        {deal.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-white/60">
                        {deal.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stacked Cashback + Coupon Combo Card matching Media (58) */}
              <div className="relative grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-[#15181e] p-2.5">
                <div className="rounded-xl bg-gradient-to-br from-[#1ba672]/22 to-[#101614] p-2.5">
                  <p className="text-[11.5px] font-black text-[#4ade80]">
                    20% cashback
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/60">
                    On every DineCash bill
                  </p>
                </div>
                <span className="absolute top-1/2 left-1/2 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white text-[#0d0f12] shadow-sm">
                  <Plus className="h-3 w-3 stroke-[3]" />
                </span>
                <div className="rounded-xl bg-gradient-to-br from-[#fc8019]/20 to-[#1a1410] p-2.5 pl-3.5">
                  <p className="text-[11.5px] font-black text-[#ff9f5a]">
                    Flat ₹100 off*
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/60">
                    Use code VITDINE
                  </p>
                </div>
              </div>

              {restaurant.supportsDelivery && (
                <Link
                  href={demoHref(`/restaurant-menu/${restaurant.id}`)}
                  className="flex items-center justify-between rounded-2xl border border-[#fc8019]/30 bg-[#fc8019]/12 px-4 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fc8019] text-white">
                      <ShoppingBag className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-[13px] font-extrabold text-white">
                        Ordering in instead?
                      </p>
                      <p className="text-[11px] text-white/70">
                        Browse the menu &amp; delivery offers
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-[#fc8019]">›</span>
                </Link>
              )}
            </section>

          {/* Menu section matching Media (58) */}
          <section
            ref={(el) => {
              sectionRefs.current.menu = el;
            }}
            id="section-menu"
            className="space-y-3 border-t border-white/8 pt-6"
          >
              <p className="text-center text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase">
                — Useful Bits —
              </p>
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-extrabold text-white">Menu</h2>
                <button
                  type="button"
                  aria-label="Search menu"
                  onClick={() =>
                    showToast(
                      restaurant.supportsDelivery
                        ? "Open Order Online menu to search items"
                        : "Menu search is available on Order Online venues"
                    )
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#181b20] text-white/75"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-[#181b20] p-2.5">
                  <div className="flex h-36 flex-col justify-between rounded-xl bg-white p-3 text-[#0d0f12]">
                    <p className="border-b border-black/10 pb-1 text-center text-[9px] font-black tracking-wider uppercase">
                      {restaurant.cuisine[0]} Specials
                    </p>
                    <div className="space-y-1.5 text-[8.5px] font-semibold text-black/75">
                      <p className="flex justify-between">
                        <span>Signature Platter</span>
                        <span>₹320</span>
                      </p>
                      <p className="flex justify-between">
                        <span>House Starter</span>
                        <span>₹220</span>
                      </p>
                      <p className="flex justify-between">
                        <span>Chef&apos;s Special</span>
                        <span>₹280</span>
                      </p>
                      <p className="flex justify-between">
                        <span>Dessert Bowl</span>
                        <span>₹160</span>
                      </p>
                    </div>
                    <p className="text-center text-[8px] font-bold text-black/40">
                      Page 1 / 12
                    </p>
                  </div>
                  <p className="mt-2 text-[11.5px] font-bold text-white/85">
                    Food · 12 pages
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#181b20] p-2.5">
                  <div className="flex h-36 flex-col justify-between rounded-xl bg-white p-3 text-[#0d0f12]">
                    <p className="border-b border-black/10 pb-1 text-center text-[9px] font-black tracking-wider uppercase">
                      Drinks &amp; Coolers
                    </p>
                    <div className="space-y-1.5 text-[8.5px] font-semibold text-black/75">
                      <p className="flex justify-between">
                        <span>Cold Coffee</span>
                        <span>₹140</span>
                      </p>
                      <p className="flex justify-between">
                        <span>Mint Mojito</span>
                        <span>₹120</span>
                      </p>
                      <p className="flex justify-between">
                        <span>Berry Shake</span>
                        <span>₹170</span>
                      </p>
                      <p className="flex justify-between">
                        <span>Iced Peach Tea</span>
                        <span>₹110</span>
                      </p>
                    </div>
                    <p className="text-center text-[8px] font-bold text-black/40">
                      Page 1 / 3
                    </p>
                  </div>
                  <p className="mt-2 text-[11.5px] font-bold text-white/85">
                    Drinks · 3 pages
                  </p>
                </div>
              </div>
              {restaurant.supportsDelivery && (
                <Link
                  href={demoHref(`/restaurant-menu/${restaurant.id}`)}
                  className="block rounded-2xl bg-[#fc8019] py-3 text-center text-xs font-extrabold text-white"
                >
                  Open full Order Online menu
                </Link>
              )}
            </section>

          {/* Photos section matching Media (59): 1 wide hero + 3-col thumbnail row */}
          <section
            ref={(el) => {
              sectionRefs.current.photos = el;
            }}
            id="section-photos"
            className="space-y-2.5 border-t border-white/8 pt-6"
          >
              <h2 className="text-[15px] font-extrabold text-white">Photos</h2>
              {photos[0] && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx(0)}
                  className="block h-44 w-full overflow-hidden rounded-2xl bg-[#181b20] focus:outline-none"
                >
                  {!failedPhotos.has(photos[0]) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photos[0]}
                      alt={`${restaurant.name} photo 1`}
                      onError={() => markPhotoFailed(photos[0])}
                      className="h-full w-full object-cover transition-transform hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white/35">
                      <Utensils className="h-7 w-7" />
                    </div>
                  )}
                </button>
              )}
              <div className="grid grid-cols-3 gap-2">
                {photos.slice(1).map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setLightboxIdx(idx + 1)}
                    className="h-24 overflow-hidden rounded-xl bg-[#181b20] focus:outline-none"
                  >
                    {!failedPhotos.has(url) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={url}
                        alt={`${restaurant.name} photo ${idx + 2}`}
                        onError={() => markPhotoFailed(url)}
                        className="h-full w-full object-cover transition-transform hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-white/35">
                        <Utensils className="h-5 w-5" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </section>

          {/* Amenities + Location + Support matching Media (60) */}
          <section
            ref={(el) => {
              sectionRefs.current.amenities = el;
            }}
            id="section-amenities"
            className="space-y-4 border-t border-white/8 pt-6"
          >
              <div>
                <h2 className="text-[15px] font-extrabold text-white">
                  Amenities ({restaurant.amenities.length})
                </h2>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  {restaurant.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#181b20] px-3 py-2.5 text-[11.5px] font-semibold text-white/85"
                    >
                      <Star className="h-3.5 w-3.5 shrink-0 text-[#1ba672]" />
                      <span className="truncate">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="text-[15px] font-extrabold text-white">
                  Location
                </h2>
                <div className="mt-2.5 overflow-hidden rounded-2xl border border-white/10 bg-[#181b20]">
                  <div className="relative flex h-28 items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#243044_0%,#111827_55%,#0b1019_100%)]">
                    <MapPin className="h-8 w-8 text-[#ef4444] drop-shadow" />
                    <span className="absolute right-2.5 bottom-2.5 rounded-lg bg-[#0d0f12]/85 px-2 py-0.5 text-[10px] font-bold text-white/85">
                      {restaurant.distanceKm.toFixed(1)} km from VIT
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <p className="text-[11.5px] leading-relaxed text-white/75">
                      {restaurant.address}
                    </p>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Directions"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => showToast("Help & support is simulated in this demo")}
                className="flex w-full items-center justify-between rounded-2xl border border-[#fde047]/25 bg-[#fde047]/8 px-3.5 py-3 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Headphones className="h-4.5 w-4.5 shrink-0 text-[#fde047]" />
                  <div>
                    <p className="text-[11.5px] font-bold text-[#fde047]">
                      Have queries or need help?
                    </p>
                    <p className="text-[10.5px] text-white/65">
                      View help &amp; support
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#fde047]" />
              </button>
            </section>

          {/* Similar section matching Media (61–62): Two horizontal carousels */}
          <section
            ref={(el) => {
              sectionRefs.current.similar = el;
            }}
            id="section-similar"
            className="space-y-4 border-t border-white/8 pt-6"
          >
              <div>
                <h2 className="mb-2.5 text-[14.5px] font-extrabold text-white">
                  Recommended in {restaurant.cuisine[0]}
                </h2>
                <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                  {similarByCuisine.map((place) => (
                    <Link
                      key={place.id}
                      href={demoHref(`/restaurant/${place.id}`)}
                      className="w-[152px] shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#181b20]"
                    >
                      <div className="relative h-24 w-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={place.imageUrl}
                          alt={place.name}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute right-1.5 bottom-1.5 inline-flex items-center gap-0.5 rounded-md bg-[#1ba672] px-1.5 py-0.5 text-[10px] font-black text-white">
                          ★ {place.avgRating.toFixed(1)}
                        </span>
                      </div>
                      <div className="p-2.5">
                        <p className="truncate text-[12px] font-extrabold text-white">
                          {place.name}
                        </p>
                        <p className="truncate text-[10px] text-white/60">
                          {place.distanceKm.toFixed(1)} km · {place.locality}
                        </p>
                        <p className="mt-1 truncate text-[10px] font-bold text-[#4ade80]">
                          {place.deals[0]?.title ?? "Dineout available"}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="mb-2.5 text-[14.5px] font-extrabold text-white">
                  Near {restaurant.name}
                </h2>
                <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                  {nearbyPlaces.map((place) => (
                    <Link
                      key={place.id}
                      href={demoHref(`/restaurant/${place.id}`)}
                      className="w-[152px] shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#181b20]"
                    >
                      <div className="relative h-24 w-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={place.imageUrl}
                          alt={place.name}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute right-1.5 bottom-1.5 inline-flex items-center gap-0.5 rounded-md bg-[#1ba672] px-1.5 py-0.5 text-[10px] font-black text-white">
                          ★ {place.avgRating.toFixed(1)}
                        </span>
                      </div>
                      <div className="p-2.5">
                        <p className="truncate text-[12px] font-extrabold text-white">
                          {place.name}
                        </p>
                        <p className="truncate text-[10px] text-white/60">
                          {place.distanceKm.toFixed(1)} km · {place.cuisine[0]}
                        </p>
                        <p className="mt-1 truncate text-[10px] font-bold text-[#4ade80]">
                          {place.deals[0]?.title ?? "Dineout available"}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
        </div>
      </div>

      {/* Bottom Sticky CTA matching Media (31).jpg + Order Online */}
      <div className="absolute inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#0d0f12]/95 px-3.5 pt-2.5 pb-3.5 backdrop-blur-md">
        <div className="mb-2 flex items-center justify-center gap-1.5 text-[10.5px] font-bold text-[#f47b86]">
          <span>+10 pts when you rate a verified visit</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href={demoHref(`/restaurant/${restaurant.id}/book`)}
            className={`flex-1 rounded-2xl py-3.5 text-center text-[13.5px] font-extrabold transition-colors ${
              restaurant.supportsDelivery
                ? "bg-[#252a32] text-white hover:bg-[#2f3540]"
                : "bg-[#1ba672] text-white hover:bg-[#159363]"
            }`}
          >
            Book a table
          </Link>
          {restaurant.supportsDelivery ? (
            <Link
              href={demoHref(`/restaurant-menu/${restaurant.id}`)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#1ba672] py-3.5 text-[13.5px] font-extrabold text-white hover:bg-[#159363]"
            >
              <ShoppingBag className="h-4 w-4" />
              Order online
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                setToast("DineCash bill pay is simulated in this demo");
                setTimeout(() => setToast(null), 2000);
              }}
              className="flex-1 rounded-2xl bg-[#1ba672] py-3.5 text-[13.5px] font-extrabold text-white hover:bg-[#159363]"
            >
              Pay bill now
            </button>
          )}
        </div>
      </div>

      <RateSheet
        open={rateOpen}
        restaurantId={restaurant.id}
        restaurantName={restaurant.name}
        visitType={visitType}
        onClose={() => setRateOpen(false)}
        onSubmitted={({ earnedPoints, capReached, rating }) => {
          setToast(
            earnedPoints > 0
              ? `Saved ${rating}★ · +${earnedPoints} points added!`
              : capReached
                ? `Saved ${rating}★ · Weekly points cap reached (5/5)`
                : `Updated your ${rating}★ rating`
          );
          setTimeout(() => setToast(null), 2500);
        }}
      />

      {/* Fullscreen Photo Lightbox */}
      {lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Restaurant photo viewer"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
        >
          <div className="flex w-full max-w-[420px] items-center justify-between pb-3 text-white">
            <span className="text-xs font-bold text-white/80">
              {restaurant.name} · {lightboxIdx + 1}/{photos.length}
            </span>
            <button
              type="button"
              aria-label="Close photo viewer"
              onClick={() => setLightboxIdx(null)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-[420px] items-center justify-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photos[lightboxIdx]}
              alt={`${restaurant.name} photo ${lightboxIdx + 1}`}
              className="max-h-[65vh] w-full rounded-2xl object-contain"
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + photos.length) % photos.length
                    )
                  }
                  className="absolute left-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % photos.length)
                  }
                  className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function RestaurantPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center bg-[#0d0f12] text-sm text-white/60">
          Loading restaurant...
        </div>
      }
    >
      <RestaurantContent />
    </Suspense>
  );
}
