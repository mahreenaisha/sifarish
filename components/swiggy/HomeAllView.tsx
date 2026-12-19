"use client";

import { useState } from "react";
import Link from "next/link";
import { ChefHat, Target } from "lucide-react";
import { CATEGORY_PLATES, SWIGGY_RESTAURANTS } from "@/data/swiggy/catalog";
import { CategoryIconRow } from "./CategoryIconRow";
import { SwiggyRestaurantCard } from "./RestaurantCard";
import { SegmentedToggle } from "./SegmentedToggle";

interface HomeAllViewProps {
  vegOnly: boolean;
}

export function HomeAllView({ vegOnly }: HomeAllViewProps) {
  const [topTab, setTopTab] = useState("top-rated");
  const [spotlightTab, setSpotlightTab] = useState("gourmet");

  const filterVeg = (list: typeof SWIGGY_RESTAURANTS) =>
    vegOnly ? list.filter((r) => r.pureVeg) : list;

  const topCarousel = filterVeg(
    topTab === "top-rated"
      ? [SWIGGY_RESTAURANTS[0], SWIGGY_RESTAURANTS[1], SWIGGY_RESTAURANTS[2], SWIGGY_RESTAURANTS[3]]
      : [SWIGGY_RESTAURANTS[8], SWIGGY_RESTAURANTS[9], SWIGGY_RESTAURANTS[0], SWIGGY_RESTAURANTS[3]]
  );

  const spotlightCards = filterVeg(
    spotlightTab === "gourmet"
      ? [SWIGGY_RESTAURANTS[0], SWIGGY_RESTAURANTS[4], SWIGGY_RESTAURANTS[5], SWIGGY_RESTAURANTS[2]]
      : [SWIGGY_RESTAURANTS[6], SWIGGY_RESTAURANTS[7], SWIGGY_RESTAURANTS[3], SWIGGY_RESTAURANTS[1]]
  );

  const fullList = filterVeg([
    SWIGGY_RESTAURANTS[8],
    SWIGGY_RESTAURANTS[9],
    SWIGGY_RESTAURANTS[10],
  ]);

  return (
    <div className="space-y-5 bg-white pb-6 pt-3">
      {/* Top Rated / Food in 15 mins */}
      <div className="px-4">
        <SegmentedToggle
          activeId={topTab}
          onChange={setTopTab}
          items={[
            {
              id: "top-rated",
              label: (
                <span
                  className={
                    topTab === "top-rated" ? "text-swiggy-orange" : "text-ink-soft"
                  }
                >
                  TOP RATED
                </span>
              ),
            },
            { id: "fast", label: "FOOD IN 15 MINS" },
          ]}
        />
      </div>

      <div className="flex gap-3 overflow-x-auto px-4 no-scrollbar">
        {topCarousel.map((r) => (
          <SwiggyRestaurantCard key={r.id} restaurant={r} variant="mini-portrait" />
        ))}
      </div>

      {/* What's on your mind? */}
      <CategoryIconRow items={CATEGORY_PLATES} />

      {/* Min ₹1000 OFF green promo banner */}
      <div className="px-4">
        <Link
          href="/collection/under-299"
          className="relative flex items-center justify-between overflow-hidden rounded-[20px] bg-gradient-to-r from-[#064e2b] via-[#0a6537] to-[#117a43] px-4 py-4 text-white shadow-sm"
        >
          <div className="z-10">
            <h3 className="text-[19px] font-black tracking-tight">Min. ₹1000 OFF</h3>
            <p className="text-[11.5px] font-medium text-white/90">
              Big Deals, Bigger Savings!
            </p>
            <span className="mt-2.5 inline-block rounded-full bg-white px-3.5 py-1 text-[10px] font-black tracking-wide text-[#064e2b]">
              ORDER NOW
            </span>
          </div>
          <div className="flex h-16 w-20 items-center justify-center rounded-2xl bg-white/10 text-[34px]">
            🎉
          </div>
        </Link>
      </div>

      {/* Gourmet Delights / In the Spotlight */}
      <div className="px-4">
        <SegmentedToggle
          activeId={spotlightTab}
          onChange={setSpotlightTab}
          items={[
            {
              id: "gourmet",
              label: (
                <span
                  className={`inline-flex items-center gap-1 ${
                    spotlightTab === "gourmet" ? "text-swiggy-orange" : "text-ink-soft"
                  }`}
                >
                  <ChefHat className="h-3.5 w-3.5" />
                  <span>Gourmet</span>
                  <span className="font-black">DELIGHTS</span>
                </span>
              ),
            },
            {
              id: "spotlight",
              label: (
                <span className="inline-flex items-center gap-1">
                  <Target className="h-3.5 w-3.5" />
                  <span>In the</span>
                  <span className="font-black">SPOTLIGHT</span>
                </span>
              ),
            },
          ]}
        />
      </div>

      <div className="flex gap-3 overflow-x-auto px-4 no-scrollbar">
        {spotlightCards.map((r) => (
          <SwiggyRestaurantCard
            key={`spot-${r.id}`}
            restaurant={r}
            variant="mini-portrait"
          />
        ))}
      </div>

      {/* Full-width vertical restaurant feed */}
      <section className="space-y-3.5 px-4 pt-1">
        <h2 className="text-[15.5px] font-extrabold text-ink">
          {fullList.length} restaurants to explore
        </h2>
        <div className="space-y-4">
          {fullList.map((r) => (
            <SwiggyRestaurantCard key={`full-${r.id}`} restaurant={r} variant="full-vertical" />
          ))}
        </div>
      </section>
    </div>
  );
}
