"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronsRight, Sparkles, User, X } from "lucide-react";
import { BottomNavigation } from "@/components/swiggy/BottomNavigation";
import { HomeAllView } from "@/components/swiggy/HomeAllView";
import { HomeEatRightView } from "@/components/swiggy/HomeEatRightView";
import { HomeOffersView } from "@/components/swiggy/HomeOffersView";
import { SearchBar, VegToggle } from "@/components/swiggy/SearchBar";
import { SubTabBar } from "@/components/swiggy/SubTabBar";
import { VerticalSwitcher } from "@/components/swiggy/VerticalSwitcher";
import { useNonSifarishGuard } from "@/components/swiggy/SifarishDemoPrompt";
import { useSwiggyStore } from "@/lib/swiggy-store";
import type { FoodSubTabId, VerticalTabId } from "@/data/swiggy/types";

const FESTIVAL_DEALS = [
  { id: "d1", title: "Merriest\nDeals", badge: "GET 70% OFF" },
  { id: "d2", title: "Scan Red &\nWin ₹1000", emoji: "🎁" },
  { id: "d3", title: "Min.\n₹200 OFF", emoji: "🎟️" },
  { id: "d4", title: "Party Under\n₹999", emoji: "🍔" },
];

export default function HomePage() {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [verticalNote, setVerticalNote] = useState<string | null>(null);
  const guardNonSifarish = useNonSifarishGuard();

  const {
    activeSubTab,
    vegOnly,
    cashbackDismissed,
    setActiveSubTab,
    toggleVegOnly,
    dismissCashback,
  } = useSwiggyStore();

  const isEatRight = activeSubTab === "eatright";
  const isOffers = activeSubTab === "offers";

  const headerGradient = isEatRight
    ? "linear-gradient(180deg, #2a1282 0%, #4c23c9 62%, #6d42e2 100%)"
    : isOffers
      ? "linear-gradient(180deg, #072617 0%, #0f4428 70%, #175c35 100%)"
      : "linear-gradient(180deg, #051c10 0%, #0a351e 65%, #114b2b 100%)";

  const activeVerticalTint = isEatRight
    ? "linear-gradient(180deg, #744cf0 0%, #4c23c9 100%)"
    : "linear-gradient(180deg, #1b653c 0%, #0b3920 100%)";

  const handleSubTabChange = (tab: FoodSubTabId) => {
    if (tab === "under299") {
      router.push("/collection/under-299");
      return;
    }
    if (tab === "sifarish") {
      router.push("/sifarish");
      return;
    }
    setActiveSubTab(tab);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleVerticalSelect = (id: VerticalTabId) => {
    if (id === "food") return;
    setVerticalNote(`${id.charAt(0).toUpperCase() + id.slice(1)} view is mocked outside this Food recreation.`);
    setTimeout(() => setVerticalNote(null), 2200);
  };

  const handleScroll = () => {
    const top = scrollRef.current?.scrollTop ?? 0;
    setScrolled(top > 180);
  };

  const activeBottomNav =
    activeSubTab === "bolt"
      ? "bolt"
      : activeSubTab === "eatright"
        ? "eatright"
        : "food";

  return (
    <div
      onClickCapture={guardNonSifarish}
      className="relative flex h-full flex-col bg-white"
    >
      {/* Sticky white SubTabBar appears when scrolled past hero (matches screenshots #3, #9, #10) */}
      {scrolled && (
        <div className="absolute inset-x-0 top-0 z-30 bg-white">
          <SubTabBar
            active={activeSubTab}
            variant="light"
            compact
            onChange={handleSubTabChange}
          />
        </div>
      )}

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto no-scrollbar"
      >
        {/* Themed Swiggy Header */}
        <header style={{ background: headerGradient }} className="text-white">
          {/* Location + Action pills */}
          <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
            <button
              type="button"
              aria-label="Change location"
              className="min-w-0 text-left"
            >
              <div className="flex items-center gap-0.5">
                <span className="text-[15.5px] font-black tracking-tight">PG 2</span>
                <ChevronDown className="h-4 w-4 text-white/90" strokeWidth={2.5} />
              </div>
              <p className="truncate text-[11px] font-medium text-white/75">
                Room No. 501, Fifth Floor, Ssm Elite...
              </p>
            </button>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label="Free delivery pass"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/25 text-[8px] font-black leading-none text-white"
              >
                FREE
              </button>
              <Link
                href="/account"
                data-sifarish-entry="true"
                aria-label="Open account"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white transition-transform active:scale-95"
              >
                <User className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* 4-Vertical Folder Tabs */}
          <VerticalSwitcher
            active="food"
            themeTint={activeVerticalTint}
            onSelect={handleVerticalSelect}
          />

          {/* Search + VEG Toggle */}
          <div className="flex items-center gap-2.5 px-3.5 pt-3 pb-2">
            <SearchBar
              readOnly
              placeholder="Try 'Cake'"
              onClick={() => router.push("/search")}
            />
            <VegToggle checked={vegOnly} onChange={toggleVegOnly} />
          </div>

          {/* Sub-tabs inside hero */}
          <SubTabBar
            active={activeSubTab}
            variant="dark"
            onChange={handleSubTabChange}
          />

          {/* Hero Banner matching active Food tab */}
          {isEatRight ? (
            <div>
              <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <div>
                  <h1 className="text-[28px] font-black leading-none tracking-tight">
                    EatRight
                  </h1>
                  <p className="mt-1.5 max-w-[170px] text-[11px] font-medium leading-snug text-white/90">
                    High protein, low cal, high fibre &amp; no added sugar meals
                  </p>
                </div>
                <div className="flex items-end gap-1 text-[34px] leading-none">
                  <span>🥗</span>
                  <span>💪</span>
                  <span>🥑</span>
                </div>
              </div>
              <Link
                href="/collection/under-299"
                className="flex items-center justify-between bg-[#5b40df] px-4 py-2 text-[11.5px] font-bold text-white"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[9px] font-black text-ink">
                    ₹
                  </span>
                  How to win ₹300 and an <strong>iPhone 17</strong>
                </span>
                <ChevronsRight className="h-4 w-4" />
              </Link>
            </div>
          ) : isOffers ? (
            <div className="flex items-center justify-between px-4 pt-3 pb-4">
              <div>
                <h1 className="text-[26px] font-black leading-[1.02] tracking-tight text-[#fde047]">
                  Offer
                  <br />
                  zone
                </h1>
                <p className="mt-1 text-[11.5px] font-semibold text-white/90">
                  Enjoy The Holiday Season!
                </p>
              </div>
              <div className="flex h-20 w-24 items-center justify-center rounded-2xl bg-white/10 text-[42px]">
                🎄
              </div>
            </div>
          ) : (
            <div className="px-3.5 pt-2 pb-4">
              <div className="mb-2.5 flex items-center justify-center gap-2 text-center">
                <span className="text-lg">🎄</span>
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#fde68a]">
                    &apos;TIS THE
                  </p>
                  <p className="text-[22px] font-black leading-none tracking-tight text-[#fde68a]">
                    SEASON
                  </p>
                </div>
                <span className="text-lg">🛷</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {FESTIVAL_DEALS.map((d) => (
                  <Link
                    key={d.id}
                    href="/collection/under-299"
                    className="flex h-[82px] w-[86px] shrink-0 flex-col items-center justify-between rounded-[14px] border border-white/15 bg-gradient-to-b from-[#166534] to-[#064e2b] p-2 text-center"
                  >
                    <p className="whitespace-pre-line text-[10px] font-extrabold leading-tight text-white">
                      {d.title}
                    </p>
                    {d.badge ? (
                      <span className="rounded-full bg-[#fde047] px-1.5 py-0.5 text-[8.5px] font-black text-[#052e16]">
                        {d.badge}
                      </span>
                    ) : (
                      <span className="text-[22px] leading-none">{d.emoji}</span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </header>

        {/* Sub-tab vertical feed body */}
        {isEatRight ? (
          <HomeEatRightView vegOnly={vegOnly} />
        ) : isOffers ? (
          <HomeOffersView vegOnly={vegOnly} />
        ) : (
          <HomeAllView vegOnly={vegOnly} />
        )}
      </div>

      {/* Transient note if another vertical is tapped */}
      {verticalNote && (
        <div className="absolute top-16 left-4 right-4 z-40 rounded-xl bg-ink/90 px-3 py-2 text-center text-[11px] font-semibold text-white shadow-lg">
          {verticalNote}
        </div>
      )}

      {/* Dismissible Cashback Banner Toast from screenshot #1 */}
      {!cashbackDismissed && activeSubTab === "all" && !scrolled && (
        <div className="relative z-20 flex items-center gap-2.5 bg-gradient-to-r from-[#064e2b] to-[#115e38] px-4 py-2.5 text-white">
          <Sparkles className="h-4.5 w-4.5 shrink-0 text-[#4ade80]" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[12.5px] font-extrabold">Earn up to ₹225 cashback</p>
            <p className="truncate text-[10.5px] text-white/80">
              with Gourmet Triple Treat! Order now.
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss banner"
            onClick={dismissCashback}
            className="rounded-full bg-white/15 p-1 text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <BottomNavigation active={activeBottomNav} onSelectSubTab={handleSubTabChange} />
    </div>
  );
}
