"use client";

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { BuzzingListGroup } from "@/lib/feed";

interface BuzzingListCardsProps {
  groups: BuzzingListGroup[];
  demoHref: (path: string) => string;
}

export function BuzzingListCards({ groups, demoHref }: BuzzingListCardsProps) {
  if (groups.length === 0) return null;

  return (
    <section>
      <div className="mb-2.5 px-4">
        <h2 className="text-[14.5px] font-extrabold text-white">
          Fresh &amp; Buzzing
        </h2>
      </div>

      {/* Swipeable Grouped List Cards inspired by Swiggy Dineout Media (51) */}
      <div className="flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
        {groups.map((group) => (
          <div
            key={group.id}
            className="w-[292px] shrink-0 rounded-[22px] border border-white/10 bg-[#161920] p-3.5"
          >
            <div className="flex items-start justify-between gap-2 pb-2.5">
              <div className="min-w-0">
                <h3
                  className="truncate text-[14px] font-black"
                  style={{ color: group.accentColor }}
                >
                  {group.title}
                </h3>
                <p className="truncate text-[10.5px] text-white/55">
                  {group.subtitle}
                </p>
              </div>
              <Link
                href={group.href}
                aria-label={`View ${group.title}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/8 text-white/80 hover:bg-white/15"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-white/6">
              {group.rows.map((row) => (
                <Link
                  key={row.restaurant.id}
                  href={demoHref(`/restaurant/${row.restaurant.id}`)}
                  className="flex items-center gap-2.5 py-2.5 transition-opacity hover:opacity-90"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={row.restaurant.imageUrl}
                    alt={row.restaurant.name}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-extrabold text-white">
                      {row.restaurant.name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] text-white/60">
                      <span className="inline-flex items-center gap-0.5 font-bold text-[#4ade80]">
                        <Star className="h-2.5 w-2.5 fill-[#4ade80] text-[#4ade80]" />
                        {row.primaryStat}
                      </span>
                      <span>· {row.restaurant.distanceKm.toFixed(1)} km</span>
                      {row.friendBadge && (
                        <span className="truncate text-[#f47b86]">
                          · {row.friendBadge}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] font-bold text-[#4ade80]">
                      {row.dealText}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
