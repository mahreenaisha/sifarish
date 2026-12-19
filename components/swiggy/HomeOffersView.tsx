"use client";

import Link from "next/link";
import { OFFER_TICKETS, SWIGGY_RESTAURANTS } from "@/data/swiggy/catalog";
import { SwiggyRestaurantCard } from "./RestaurantCard";

interface HomeOffersViewProps {
  vegOnly: boolean;
}

export function HomeOffersView({ vegOnly }: HomeOffersViewProps) {
  const filterVeg = (list: typeof SWIGGY_RESTAURANTS) =>
    vegOnly ? list.filter((r) => r.pureVeg) : list;

  const topOffers = filterVeg([
    SWIGGY_RESTAURANTS[6],
    SWIGGY_RESTAURANTS[7],
    SWIGGY_RESTAURANTS[4],
    SWIGGY_RESTAURANTS[2],
  ]);

  const brands = filterVeg([
    SWIGGY_RESTAURANTS[7],
    SWIGGY_RESTAURANTS[3],
    SWIGGY_RESTAURANTS[9],
  ]);

  return (
    <div className="space-y-5 bg-white pb-6 pt-4">
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between px-4">
          <h2 className="text-[16px] font-extrabold text-ink">Top Offer For You</h2>
          <Link
            href="/collection/under-299"
            className="text-[12px] font-bold text-swiggy-orange underline"
          >
            See All
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto px-4 no-scrollbar">
          {topOffers.map((r) => (
            <SwiggyRestaurantCard key={r.id} restaurant={r} variant="mini-portrait" />
          ))}
        </div>
      </section>

      {/* Dark Gourmet banner strip */}
      <div className="px-4">
        <Link
          href="/collection/under-299"
          className="flex items-center justify-between overflow-hidden rounded-[16px] bg-gradient-to-r from-[#072617] to-[#12452b] px-4 py-3 text-white"
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Gourmet
            </p>
            <p className="text-[13.5px] font-extrabold">
              Best Meals Under ₹499 »
            </p>
          </div>
          <span className="text-[28px]">🍔</span>
        </Link>
      </div>

      {/* Ticket-notch pastel offer tiles */}
      <section className="space-y-2.5">
        <h2 className="px-4 text-[16px] font-extrabold text-ink">
          Offers You Can&apos;t Miss
        </h2>
        <div className="flex gap-2.5 overflow-x-auto px-4 pb-1 no-scrollbar">
          {OFFER_TICKETS.map((t) => (
            <Link
              key={t.id}
              href="/collection/under-299"
              style={{ backgroundColor: t.bg, color: t.ink }}
              className="ticket-card flex h-[92px] w-[78px] shrink-0 flex-col items-center justify-center rounded-[14px] px-2 text-center shadow-[0_2px_6px_rgba(2,6,12,0.04)]"
            >
              <span className="text-[10px] font-bold opacity-80">{t.top}</span>
              <span className="text-[17px] font-black leading-none tracking-tight">
                {t.big}
              </span>
              <span className="mt-0.5 text-[13px] font-black leading-none">
                {t.sub}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="px-4 text-[16px] font-extrabold text-ink">
          Brands With Top Deals
        </h2>
        <div className="flex gap-3 overflow-x-auto px-4 no-scrollbar">
          {brands.map((r) => (
            <SwiggyRestaurantCard
              key={`brand-${r.id}`}
              restaurant={r}
              variant="mini-portrait"
            />
          ))}
        </div>
      </section>
    </div>
  );
}
