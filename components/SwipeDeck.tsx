"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { BookmarkCheck, Check, Heart, X } from "lucide-react";
import type { CollegeFeedItem, FriendsFeedItem } from "@/lib/feed";
import type { Restaurant } from "@/lib/types";
import { RestaurantCard } from "./RestaurantCard";

export type DeckCardEntry =
  | { kind: "friends"; item: FriendsFeedItem }
  | { kind: "college"; item: CollegeFeedItem };

interface SwipeDeckProps {
  cards: DeckCardEntry[];
  shortlistIds: string[];
  onSwipeRight: (restaurantId: string) => void;
  onSwipeLeft: (restaurantId: string) => void;
  onCompleteDeck: () => void;
  onDismissShortlist: () => void;
  mode: "deck" | "shortlist";
  onOrderClick: (restaurant: Restaurant) => void;
}

function DraggableCard({
  entry,
  isTop,
  onSwipe,
}: {
  entry: DeckCardEntry;
  isTop: boolean;
  onSwipe: (dir: "left" | "right") => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-160, 160], [-10, 10]);
  const saveOpacity = useTransform(x, [30, 110], [0, 1]);
  const skipOpacity = useTransform(x, [-110, -30], [1, 0]);

  return (
    <motion.div
      style={{ x, rotate, zIndex: isTop ? 20 : 10 }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      onDragEnd={(_, info) => {
        if (info.offset.x > 85) onSwipe("right");
        else if (info.offset.x < -85) onSwipe("left");
      }}
      initial={{ scale: isTop ? 1 : 0.96, opacity: 0.9, y: isTop ? 0 : 8 }}
      animate={{ scale: isTop ? 1 : 0.96, opacity: 1, y: isTop ? 0 : 8 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.16 } }}
      className="relative cursor-grab active:cursor-grabbing select-none"
    >
      <motion.span
        style={{ opacity: saveOpacity }}
        className="pointer-events-none absolute top-4 left-4 z-30 rounded-xl border-2 border-emerald-600 bg-white/95 px-3 py-1 text-xs font-extrabold tracking-wide text-emerald-700"
      >
        SHORTLIST
      </motion.span>
      <motion.span
        style={{ opacity: skipOpacity }}
        className="pointer-events-none absolute top-4 right-4 z-30 rounded-xl border-2 border-rose-500 bg-white/95 px-3 py-1 text-xs font-extrabold tracking-wide text-rose-600"
      >
        HIDE
      </motion.span>

      {entry.kind === "friends" ? (
        <RestaurantCard
          restaurant={entry.item.restaurant}
          variant="deck"
          friendRatings={entry.item.friendRatings}
          showActions={false}
        />
      ) : (
        <RestaurantCard
          restaurant={entry.item.restaurant}
          variant="college"
          studentsThisMonth={entry.item.studentsThisMonth}
          showActions={false}
        />
      )}
    </motion.div>
  );
}

export function SwipeDeck({
  cards,
  shortlistIds,
  onSwipeRight,
  onSwipeLeft,
  onCompleteDeck,
  onDismissShortlist,
  mode,
  onOrderClick,
}: SwipeDeckProps) {
  const deckCards = cards.slice(0, 5);
  const [index, setIndex] = useState(0);

  if (mode === "shortlist") {
    const shortlisted = cards.filter((c) => shortlistIds.includes(c.item.restaurant.id));
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white md:absolute">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-swiggy-soft text-swiggy">
              <BookmarkCheck className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-ink">Your shortlist</h2>
              <p className="text-xs text-muted">
                {shortlisted.length} spot{shortlisted.length === 1 ? "" : "s"} picked from friends
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissShortlist}
            className="rounded-xl bg-ink px-3.5 py-2 text-xs font-bold text-white"
          >
            Open feed
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 no-scrollbar">
          {shortlisted.map((entry) =>
            entry.kind === "friends" ? (
              <RestaurantCard
                key={entry.item.restaurant.id}
                restaurant={entry.item.restaurant}
                variant="feed"
                friendRatings={entry.item.friendRatings}
                showActions
                onOrderClick={onOrderClick}
              />
            ) : (
              <RestaurantCard
                key={entry.item.restaurant.id}
                restaurant={entry.item.restaurant}
                variant="college"
                studentsThisMonth={entry.item.studentsThisMonth}
                showActions
                onOrderClick={onOrderClick}
              />
            )
          )}
        </div>

        <div className="border-t border-line bg-white p-4">
          <button
            type="button"
            onClick={onDismissShortlist}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-swiggy py-3.5 text-sm font-bold text-white"
          >
            <Check className="h-4 w-4" />
            Done, show Friends&apos; Eats feed
          </button>
        </div>
      </div>
    );
  }

  const current = deckCards[index];

  const handleAction = (dir: "left" | "right") => {
    if (!current) return;
    const id = current.item.restaurant.id;
    if (dir === "right") onSwipeRight(id);
    else onSwipeLeft(id);

    const next = index + 1;
    if (next >= deckCards.length) {
      onCompleteDeck();
    } else {
      setIndex(next);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-surface md:absolute">
      <div className="flex items-start justify-between px-5 pt-6 pb-3">
        <div className="pr-4">
          <span className="inline-block rounded-full bg-swiggy-soft px-2.5 py-0.5 text-[11px] font-bold text-swiggy">
            Quick pick · {Math.min(index + 1, deckCards.length)} of {deckCards.length}
          </span>
          <h2 className="mt-2 text-xl font-extrabold leading-tight text-ink">
            Wanna see what your friends have been eating?
          </h2>
          <p className="mt-1 text-xs text-muted">
            Swipe right to shortlist, left to hide. Shows once.
          </p>
        </div>
        <button
          type="button"
          onClick={onCompleteDeck}
          className="shrink-0 rounded-full px-2.5 py-1 text-xs font-bold text-muted hover:bg-white hover:text-ink"
        >
          Skip
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-4">
        <div className="w-full max-w-[350px]">
          <AnimatePresence mode="wait">
            {current && (
              <DraggableCard
                key={current.item.restaurant.id}
                entry={current}
                isTop
                onSwipe={handleAction}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 px-6 pb-8 pt-2">
        <button
          type="button"
          onClick={() => handleAction("left")}
          aria-label="Hide restaurant"
          className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-white text-rose-500 shadow-sm transition-transform active:scale-95"
        >
          <X className="h-6 w-6" strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onClick={() => handleAction("right")}
          aria-label="Shortlist restaurant"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-swiggy text-white shadow-md transition-transform active:scale-95"
        >
          <Heart className="h-7 w-7 fill-white" />
        </button>
      </div>
    </div>
  );
}
