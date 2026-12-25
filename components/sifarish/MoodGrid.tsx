"use client";

import { useState } from "react";
import { DINEOUT_MOODS, restaurantMatchesMood } from "@/lib/feed";
import type { FriendsFeedItem, MoodId } from "@/lib/feed";

const MOOD_IMAGES: Record<MoodId, string> = {
  cafes:
    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
  squad:
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
  budget:
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
  late_night:
    "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
  date_night:
    "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=600&q=80",
  chill:
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
};

interface MoodGridProps {
  activeMood: MoodId | null;
  onSelectMood: (mood: MoodId | null) => void;
  circleItems: FriendsFeedItem[];
}

export function MoodGrid({ activeMood, onSelectMood, circleItems }: MoodGridProps) {
  const [failedIds, setFailedIds] = useState<Set<MoodId>>(() => new Set());

  return (
    <section className="px-4">
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-[15px] font-extrabold tracking-tight text-white">
          What&apos;s your mood today?
        </h2>
        {activeMood && (
          <button
            type="button"
            onClick={() => onSelectMood(null)}
            className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10.5px] font-bold text-[#ff8fa3] transition-colors hover:bg-white/15"
          >
            Clear
          </button>
        )}
      </div>

      {/* 2×3 full-bleed photographic mood cards */}
      <div className="grid grid-cols-3 gap-2">
        {DINEOUT_MOODS.map((mood) => {
          const active = activeMood === mood.id;
          const friendSpots = circleItems.filter((item) =>
            restaurantMatchesMood(item.restaurant, mood.id)
          ).length;

          return (
            <button
              key={mood.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectMood(active ? null : mood.id)}
              style={{
                background: `linear-gradient(155deg, ${mood.accentFrom} 0%, ${mood.accentTo} 100%)`,
              }}
              className={`group relative h-[112px] overflow-hidden rounded-[18px] border text-left transition-all duration-200 active:scale-[0.97] ${
                active
                  ? "border-[#ff6b81] ring-2 ring-[#ff6b81]/55"
                  : "border-white/10 hover:border-white/30"
              }`}
            >
              {!failedIds.has(mood.id) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={MOOD_IMAGES[mood.id]}
                  alt=""
                  aria-hidden="true"
                  onError={() =>
                    setFailedIds((prev) => {
                      if (prev.has(mood.id)) return prev;
                      const next = new Set(prev);
                      next.add(mood.id);
                      return next;
                    })
                  }
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  draggable={false}
                />
              )}

              {/* Bottom editorial scrim for crisp text legibility */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(10,12,16,0.12) 0%, rgba(10,12,16,0.28) 42%, rgba(10,12,16,0.92) 100%)",
                }}
              />

              {/* Subtle top-right count pill — never collides with title */}
              {friendSpots > 0 && (
                <span className="absolute top-2 right-2 inline-flex min-w-[18px] items-center justify-center rounded-full bg-black/55 px-1.5 py-[2px] text-[9.5px] font-extrabold leading-none text-white backdrop-blur-sm">
                  {friendSpots}
                </span>
              )}

              {/* Bottom-left bold mood label */}
              <div className="relative z-10 flex h-full flex-col justify-end p-2.5">
                <span className="text-[12px] font-black leading-[1.15] text-white drop-shadow-sm">
                  {mood.label}
                </span>
                <span className="mt-0.5 truncate text-[9.5px] font-semibold text-white/70">
                  {friendSpots > 0
                    ? `${friendSpots} ${friendSpots === 1 ? "spot" : "spots"}`
                    : mood.subtitle}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
