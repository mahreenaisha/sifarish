"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Star, X } from "lucide-react";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { formatRelativeDate } from "@/lib/feed";
import type { CircleStoryEntry } from "@/lib/feed";

interface CircleStoryStripProps {
  entries: CircleStoryEntry[];
  demoHref: (path: string) => string;
}

export function CircleStoryStrip({ entries, demoHref }: CircleStoryStripProps) {
  const [active, setActive] = useState<CircleStoryEntry | null>(null);

  if (entries.length === 0) return null;

  return (
    <>
      <section className="px-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-extrabold tracking-wide text-white/55 uppercase">
            Recent circle check-ins
          </p>
          <span className="text-[10.5px] font-semibold text-white/40">
            Tap to peek
          </span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
          {entries.map((entry) => {
            const high = entry.latestRating >= 4.5;
            return (
              <button
                key={entry.user.id}
                type="button"
                onClick={() => setActive(entry)}
                className="group flex w-[60px] shrink-0 flex-col items-center gap-1 text-center focus:outline-none"
              >
                <div className="relative">
                  <div
                    className="rounded-full p-[2.5px] transition-transform group-active:scale-95"
                    style={{
                      background: high
                        ? "linear-gradient(135deg, #4ade80 0%, #1ba672 55%, #f47b86 100%)"
                        : "linear-gradient(135deg, #d64e5a 0%, #9b2c88 100%)",
                    }}
                  >
                    <div className="rounded-full bg-[#0d0f12] p-[2px]">
                      <UserAvatar user={entry.user} size="md" />
                    </div>
                  </div>
                  <span
                    className={`absolute -right-1 -bottom-0.5 inline-flex items-center gap-0.5 rounded-full border border-[#0d0f12] px-1.5 py-[1px] text-[8.5px] font-black shadow-xs ${
                      high
                        ? "bg-[#1ba672] text-white"
                        : "bg-[#fde047] text-[#111317]"
                    }`}
                  >
                    {entry.latestRating}★
                  </span>
                </div>
                <span className="w-full truncate text-[10.5px] font-bold text-white/85">
                  {entry.user.name.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Friend Check-In Bottom Sheet */}
      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${active.user.name}'s recent Dineout spots`}
          onClick={() => setActive(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] overflow-hidden rounded-[26px] border border-[#7b2a6e]/45 bg-[#15111f] text-white shadow-2xl"
          >
            <div
              style={{
                background:
                  "linear-gradient(135deg, #3c1752 0%, #7d255e 58%, #be4056 100%)",
              }}
              className="flex items-center justify-between gap-3 px-4 py-3.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <UserAvatar user={active.user} size="md" className="border-2 border-white/60" />
                <div className="min-w-0">
                  <p className="truncate text-[14.5px] font-black leading-tight">
                    {active.user.name}
                  </p>
                  <p className="truncate text-[11px] font-medium text-white/80">
                    {active.visits.length} verified Dineout{" "}
                    {active.visits.length === 1 ? "visit" : "visits"} · Avg{" "}
                    {active.avgRating.toFixed(1)}★
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setActive(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/30 text-white hover:bg-black/45"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[55vh] space-y-2.5 overflow-y-auto p-4 no-scrollbar">
              {active.visits.slice(0, 4).map((v) => (
                <Link
                  key={`${v.restaurant.id}-${v.date}`}
                  href={demoHref(`/restaurant/${v.restaurant.id}`)}
                  onClick={() => setActive(null)}
                  className="flex items-center gap-3 rounded-2xl border border-white/8 bg-[#1d1828] p-2.5 transition-colors hover:border-[#f47b86]/45"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={v.restaurant.imageUrl}
                    alt={v.restaurant.name}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-extrabold text-white">
                      {v.restaurant.name}
                    </p>
                    <p className="truncate text-[11px] text-white/55">
                      {v.restaurant.area} · {formatRelativeDate(v.date)}
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] font-bold text-[#4ade80]">
                      {v.restaurant.deals[0]?.title ?? v.restaurant.costForTwo}
                    </p>
                  </div>
                  <div className="shrink-0 rounded-xl bg-[#1ba672]/20 px-2 py-1 text-center">
                    <p className="inline-flex items-center gap-0.5 text-[12px] font-black text-[#4ade80]">
                      {v.rating}
                      <Star className="h-3 w-3 fill-[#4ade80] text-[#4ade80]" />
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            <div className="border-t border-white/10 p-3.5">
              <Link
                href={demoHref(`/sifarish/user/${active.user.id}`)}
                onClick={() => setActive(null)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-[12px] font-extrabold text-[#15111f]"
              >
                View {active.user.name.split(" ")[0]}&apos;s full profile
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
