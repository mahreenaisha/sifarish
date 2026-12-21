"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { formatRelativeDate } from "@/lib/feed";
import type { FriendsFeedItem } from "@/lib/feed";

interface FeaturedDeckProps {
  items: FriendsFeedItem[];
  demoHref: (path: string) => string;
}

export function FeaturedDeck({ items, demoHref }: FeaturedDeckProps) {
  const deck = items.slice(0, 6);
  const [index, setIndex] = useState(0);

  if (deck.length === 0) return null;

  const safeIdx = index % deck.length;
  const current = deck[safeIdx];
  const next1 = deck.length > 1 ? deck[(safeIdx + 1) % deck.length] : null;
  const next2 = deck.length > 2 ? deck[(safeIdx + 2) % deck.length] : null;

  const leadFriend = current.friendRatings[0];
  const deal = current.restaurant.deals[0];

  const step = (delta: number) => {
    setIndex((i) => (i + delta + deck.length) % deck.length);
  };

  return (
    <section className="px-4">
      <div className="mb-2.5 flex items-center justify-between">
        <div>
          <h2 className="text-[14.5px] font-extrabold text-white">
            Featured by your circle
          </h2>
          <p className="text-[10.5px] font-medium text-white/50">
            Verified Dineout picks from friends this month
          </p>
        </div>
        <Link
          href={demoHref("/sifarish/trending?mode=dineout&scope=circle")}
          className="text-[11.5px] font-bold text-[#f47b86]"
        >
          View all ›
        </Link>
      </div>

      {/* Stacked Depth Deck inspired by Swiggy Dineout Media (52–54) */}
      <div className="relative h-[268px] w-full pr-6">
        {next2 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-0 bottom-4 left-8 overflow-hidden rounded-[22px] border border-white/10 bg-[#1a1622] opacity-55"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={next2.restaurant.imageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-black/45" />
          </div>
        )}

        {next1 && (
          <button
            type="button"
            aria-label={`Next pick: ${next1.restaurant.name}`}
            onClick={() => step(1)}
            className="absolute top-2 right-3 bottom-2 left-4 overflow-hidden rounded-[22px] border border-white/12 bg-[#1a1622] opacity-80 transition-transform hover:translate-x-0.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={next1.restaurant.imageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-black/30" />
          </button>
        )}

        {/* Active Front Card */}
        <Link
          href={demoHref(`/restaurant/${current.restaurant.id}`)}
          className="group absolute inset-y-0 right-6 left-0 block overflow-hidden rounded-[24px] border border-[#7b2a6e]/45 bg-[#181b20] shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.restaurant.imageUrl}
            alt={current.restaurant.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(13,15,18,0.45) 0%, rgba(13,15,18,0.05) 38%, rgba(13,15,18,0.88) 100%)",
            }}
          />

          {/* Top Friend Endorsement Pill */}
          {leadFriend && (
            <div className="absolute top-3 left-3 flex max-w-[88%] items-center gap-1.5 rounded-full border border-white/15 bg-black/65 py-1 pr-3 pl-1 backdrop-blur-md">
              <UserAvatar user={leadFriend.user} size="xs" />
              <span className="truncate text-[10.5px] font-bold text-white">
                {leadFriend.user.name.split(" ")[0]} gave{" "}
                <span className="text-[#fde047]">{leadFriend.rating}★</span>
                <span className="text-white/55">
                  {" "}
                  · {formatRelativeDate(leadFriend.date)}
                </span>
              </span>
            </div>
          )}

          {/* Overlapping Dark Bottom Card matching Media (52–53) */}
          <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-white/10 bg-[#111318]/92 p-3 backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[15.5px] font-black leading-tight text-white">
                  {current.restaurant.name}
                </p>
                <p className="mt-0.5 truncate text-[11px] font-medium text-white/65">
                  {current.restaurant.distanceKm.toFixed(1)} km ·{" "}
                  {current.restaurant.area}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-[#1ba672] px-2 py-0.5 text-[11.5px] font-black text-white">
                <Star className="h-3 w-3 fill-white text-white" />
                {current.avgFriendRating.toFixed(1)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="truncate rounded-md bg-[#1ba672]/18 px-2 py-0.5 text-[10.5px] font-extrabold text-[#4ade80]">
                {deal?.title ?? current.restaurant.costForTwo}
              </span>
              {current.friendRatings.length > 1 && (
                <div className="flex shrink-0 items-center -space-x-1.5">
                  {current.friendRatings.slice(0, 3).map((fr) => (
                    <UserAvatar
                      key={fr.user.id}
                      user={fr.user}
                      size="xs"
                      className="border border-[#111318]"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </Link>

        {/* Left/Right Deck Controls */}
        {deck.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous featured pick"
              onClick={() => step(-1)}
              className="absolute top-1/2 left-2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm hover:bg-black/80"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next featured pick"
              onClick={() => step(1)}
              className="absolute top-1/2 right-8 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm hover:bg-black/80"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Pagination Counter Pill matching Media (54) */}
      {deck.length > 1 && (
        <div className="mt-2.5 flex items-center justify-center gap-1.5">
          {deck.map((item, idx) =>
            idx === safeIdx ? (
              <span
                key={item.restaurant.id}
                className="rounded-full bg-white px-2 py-0.5 text-[9.5px] font-black text-[#0d0f12]"
              >
                {safeIdx + 1}/{deck.length}
              </span>
            ) : (
              <button
                key={item.restaurant.id}
                type="button"
                aria-label={`Show card ${idx + 1}`}
                onClick={() => setIndex(idx)}
                className="h-1.5 w-1.5 rounded-full bg-white/30 hover:bg-white/60"
              />
            )
          )}
        </div>
      )}
    </section>
  );
}
