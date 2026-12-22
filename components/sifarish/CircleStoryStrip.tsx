"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play, Star, X } from "lucide-react";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { STORY_WINDOW_DAYS, formatRelativeDate } from "@/lib/feed";
import type { CircleStoryEntry } from "@/lib/feed";

interface CircleStoryStripProps {
  entries: CircleStoryEntry[];
  demoHref: (path: string) => string;
}

const STORY_DURATION_MS = 5000;

export function CircleStoryStrip({ entries, demoHref }: CircleStoryStripProps) {
  const [friendIdx, setFriendIdx] = useState<number | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [viewedIds, setViewedIds] = useState<Set<string>>(() => new Set());

  const activeEntry = friendIdx !== null ? entries[friendIdx] ?? null : null;
  const activeVisit = activeEntry ? activeEntry.visits[slideIdx] ?? null : null;

  const markViewed = useCallback((userId: string) => {
    setViewedIds((prev) => {
      if (prev.has(userId)) return prev;
      const next = new Set(prev);
      next.add(userId);
      return next;
    });
  }, []);

  const openStory = (idx: number) => {
    setFriendIdx(idx);
    setSlideIdx(0);
    setProgress(0);
    setPaused(false);
    if (entries[idx]) markViewed(entries[idx].user.id);
  };

  const closeStory = useCallback(() => {
    setFriendIdx(null);
    setSlideIdx(0);
    setProgress(0);
    setPaused(false);
  }, []);

  const goNext = useCallback(() => {
    if (friendIdx === null) return;
    const entry = entries[friendIdx];
    if (!entry) {
      closeStory();
      return;
    }
    if (slideIdx < entry.visits.length - 1) {
      setSlideIdx((s) => s + 1);
      setProgress(0);
    } else if (friendIdx < entries.length - 1) {
      const nextFriend = friendIdx + 1;
      setFriendIdx(nextFriend);
      setSlideIdx(0);
      setProgress(0);
      markViewed(entries[nextFriend].user.id);
    } else {
      closeStory();
    }
  }, [friendIdx, slideIdx, entries, closeStory, markViewed]);

  const goPrev = useCallback(() => {
    if (friendIdx === null) return;
    if (slideIdx > 0) {
      setSlideIdx((s) => s - 1);
      setProgress(0);
    } else if (friendIdx > 0) {
      const prevFriend = friendIdx - 1;
      const prevEntry = entries[prevFriend];
      setFriendIdx(prevFriend);
      setSlideIdx(Math.max(0, prevEntry.visits.length - 1));
      setProgress(0);
      markViewed(prevEntry.user.id);
    } else {
      setProgress(0);
    }
  }, [friendIdx, slideIdx, entries, markViewed]);

  useEffect(() => {
    if (friendIdx === null || paused || !activeVisit) return;
    const stepMs = 50;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + (stepMs / STORY_DURATION_MS) * 100;
        if (next >= 100) {
          return 100;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [friendIdx, slideIdx, paused, activeVisit]);

  useEffect(() => {
    if (progress >= 100 && friendIdx !== null) {
      goNext();
    }
  }, [progress, friendIdx, goNext]);

  useEffect(() => {
    if (friendIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeStory();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [friendIdx, closeStory, goNext, goPrev]);

  if (entries.length === 0) return null;

  return (
    <>
      <section className="px-4 pt-1">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wide text-white/55">
            Recent ratings · Last {STORY_WINDOW_DAYS} days
          </span>
        </div>
        <div className="flex gap-3.5 overflow-x-auto pb-1 no-scrollbar">
          {entries.map((entry, idx) => {
            const seen = viewedIds.has(entry.user.id);
            return (
              <button
                key={entry.user.id}
                type="button"
                aria-label={`View ${entry.user.name}'s story`}
                onClick={() => openStory(idx)}
                className="group flex w-[70px] shrink-0 flex-col items-center gap-1.5 text-center focus:outline-none"
              >
                <div
                  className="rounded-full p-[3px] transition-transform group-active:scale-95"
                  style={{
                    background: seen
                      ? "#353945"
                      : "linear-gradient(135deg, #9b2c88 0%, #e14961 52%, #f59e0b 100%)",
                  }}
                >
                  <div className="rounded-full bg-[#0d0f12] p-[2.5px]">
                    <UserAvatar
                      user={entry.user}
                      size="lg"
                      className="h-[56px] w-[56px] text-[15px]"
                    />
                  </div>
                </div>
                <span
                  className={`w-full truncate text-[11px] font-bold ${
                    seen ? "text-white/50" : "text-white/90"
                  }`}
                >
                  {entry.user.name.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Full-bleed Instagram-style Story Viewer */}
      {activeEntry && activeVisit && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeEntry.user.name}'s story`}
          onClick={closeStory}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-full w-full max-w-[410px] flex-col overflow-hidden bg-[#121318] sm:h-[92vh] sm:max-h-[780px] sm:rounded-[28px] sm:border sm:border-white/12 sm:shadow-2xl"
          >
            {/* Full-bleed Restaurant Photo Background */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={`${activeEntry.user.id}-${activeVisit.restaurant.id}`}
              src={activeVisit.restaurant.imageUrl}
              alt={activeVisit.restaurant.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.12) 28%, rgba(0,0,0,0.12) 55%, rgba(0,0,0,0.88) 100%)",
              }}
            />

            {/* Tap Zones (Left 35% prev / Right 65% next) */}
            <button
              type="button"
              aria-label="Previous story"
              onClick={goPrev}
              className="absolute inset-y-16 left-0 z-10 w-[35%] cursor-pointer bg-transparent focus:outline-none"
            />
            <button
              type="button"
              aria-label="Next story"
              onClick={goNext}
              className="absolute inset-y-16 right-0 z-10 w-[65%] cursor-pointer bg-transparent focus:outline-none"
            />

            {/* Top Progress Bars + User Header */}
            <div className="relative z-20 px-3.5 pt-3">
              <div className="flex items-center gap-1">
                {activeEntry.visits.map((v, i) => {
                  const pct = i < slideIdx ? 100 : i === slideIdx ? progress : 0;
                  return (
                    <div
                      key={`${v.restaurant.id}-${i}`}
                      className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30"
                    >
                      <div
                        className="h-full rounded-full bg-white transition-[width] duration-75 ease-linear"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <Link
                  href={demoHref(`/sifarish/user/${activeEntry.user.id}`)}
                  onClick={closeStory}
                  className="flex min-w-0 items-center gap-2.5"
                >
                  <UserAvatar
                    user={activeEntry.user}
                    size="sm"
                    className="border border-white/60"
                  />
                  <div className="min-w-0 text-left">
                    <p className="truncate text-[13px] font-black leading-tight text-white">
                      {activeEntry.user.name}
                    </p>
                    <p className="truncate text-[10.5px] font-medium text-white/80">
                      Rated {formatRelativeDate(activeVisit.date)} ·{" "}
                      {activeVisit.visitType === "delivery" ? "Delivery" : "Dineout"}
                    </p>
                  </div>
                </Link>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={paused ? "Resume story" : "Pause story"}
                    onClick={() => setPaused((p) => !p)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm hover:bg-black/65"
                  >
                    {paused ? (
                      <Play className="h-3.5 w-3.5 fill-white" />
                    ) : (
                      <Pause className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Close story"
                    onClick={closeStory}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm hover:bg-black/65"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Subtle Desktop Arrow Hints */}
            <button
              type="button"
              aria-label="Previous"
              onClick={goPrev}
              className="absolute top-1/2 left-2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white/85 hover:bg-black/65 sm:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={goNext}
              className="absolute top-1/2 right-2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white/85 hover:bg-black/65 sm:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Bottom Story Content Card */}
            <div className="relative z-20 mt-auto p-4">
              <div className="rounded-[22px] border border-white/15 bg-black/65 p-4 backdrop-blur-md">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[17px] font-black leading-tight text-white">
                      {activeVisit.restaurant.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11.5px] font-medium text-white/75">
                      {activeVisit.restaurant.area} ·{" "}
                      {activeVisit.restaurant.cuisine.slice(0, 2).join(", ")}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#1ba672] px-2.5 py-1 text-[13px] font-black text-white">
                    {activeVisit.rating}
                    <Star className="h-3.5 w-3.5 fill-white text-white" />
                  </span>
                </div>

                <p className="mt-2 truncate text-[11.5px] font-bold text-[#4ade80]">
                  {activeVisit.restaurant.deals[0]?.title ??
                    activeVisit.restaurant.costForTwo}
                </p>

                <div className="mt-3.5 flex items-center gap-2">
                  <Link
                    href={demoHref(`/restaurant/${activeVisit.restaurant.id}`)}
                    onClick={closeStory}
                    className="flex-1 rounded-xl bg-white py-2.5 text-center text-[12.5px] font-extrabold text-[#111317] transition-opacity hover:opacity-90"
                  >
                    View spot
                  </Link>
                  <Link
                    href={demoHref(`/sifarish/user/${activeEntry.user.id}`)}
                    onClick={closeStory}
                    className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-[12.5px] font-bold text-white hover:bg-white/20"
                  >
                    Profile
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
