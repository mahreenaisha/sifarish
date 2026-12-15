"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Coins, Sparkles, Star } from "lucide-react";
import { useDemoHref } from "@/lib/nav";
import {
  REDEEM_BLOCK_POINTS,
  REDEEM_BLOCK_RUPEES,
  WEEKLY_RATING_CAP,
  canRedeemPoints,
  countEarnedRatingsInWeek,
  getPointsBalance,
} from "@/lib/points";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";

function PointsContent() {
  const hydrated = useHydrated();
  const { pointsLedger } = useSifarishStore();
  const demoHref = useDemoHref();

  const activeLedger = hydrated ? pointsLedger : [];
  const balance = getPointsBalance(activeLedger);
  const weekRatings = countEarnedRatingsInWeek(activeLedger);
  const progressPct = Math.min(100, (weekRatings / WEEKLY_RATING_CAP) * 100);
  const readyToRedeem = canRedeemPoints(balance);

  return (
    <main className="min-h-full bg-surface pb-8">
      <header className="border-b border-line bg-white px-4 py-4">
        <h1 className="text-xl font-extrabold text-ink">Sifarish Points</h1>
        <p className="text-xs text-muted">
          Rate verified Dineout visits, save on your next table
        </p>
      </header>

      <div className="space-y-4 p-4">
        {/* Balance Card */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#fc8019] to-[#e56500] p-5 text-white shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                <Sparkles className="h-3 w-3" />
                Swiggy Student Rewards
              </span>
              <div className="mt-3 text-4xl font-extrabold tracking-tight">
                {balance} <span className="text-lg font-bold text-white/90">pts</span>
              </div>
              <p className="mt-1 text-xs font-medium text-white/90">
                {REDEEM_BLOCK_POINTS} pts = ₹{REDEEM_BLOCK_RUPEES} off your next Dineout booking
              </p>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
              <Coins className="h-6 w-6" />
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-2xl bg-black/15 px-3.5 py-2.5 text-xs font-bold">
            <span>
              {readyToRedeem
                ? `Unlocked: ₹${REDEEM_BLOCK_RUPEES} off ready on next booking`
                : `${REDEEM_BLOCK_POINTS - balance} pts away from ₹${REDEEM_BLOCK_RUPEES} off`}
            </span>
            <Link
              href={demoHref("/")}
              className="inline-flex items-center gap-1 text-white underline"
            >
              Book
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Weekly Cap Card */}
        <section className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 fill-swiggy text-swiggy" />
              <h2 className="text-sm font-extrabold text-ink">Weekly rating cap</h2>
            </div>
            <span className="text-xs font-extrabold text-swiggy">
              {weekRatings}/{WEEKLY_RATING_CAP} rated visits this week
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full rounded-full bg-swiggy transition-all"
            />
          </div>
          <p className="mt-2 text-xs text-muted">
            +10 points per verified Dineout rating, capped at {WEEKLY_RATING_CAP} ratings per week.
          </p>
        </section>

        {/* Ledger */}
        <section className="rounded-2xl border border-line bg-white p-4">
          <h2 className="text-sm font-extrabold text-ink">Points activity</h2>
          <div className="mt-3 divide-y divide-line">
            {activeLedger.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-ink">
                    {entry.restaurantName}
                  </p>
                  <p className="text-[11px] text-muted">{entry.reason}</p>
                </div>
                <span
                  className={`shrink-0 text-xs font-extrabold ${
                    entry.delta > 0 ? "text-emerald-600" : "text-swiggy"
                  }`}
                >
                  {entry.delta > 0 ? `+${entry.delta}` : entry.delta} pts
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function PointsPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted">Loading points...</div>}>
      <PointsContent />
    </Suspense>
  );
}
