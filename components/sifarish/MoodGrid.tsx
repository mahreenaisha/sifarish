"use client";

import { Coffee, Moon, Sparkles, Utensils, Wallet, Wifi } from "lucide-react";
import { DINEOUT_MOODS, restaurantMatchesMood } from "@/lib/feed";
import type { FriendsFeedItem, MoodId } from "@/lib/feed";

const MOOD_ICONS: Record<MoodId, React.ComponentType<{ className?: string }>> = {
  cafes: Coffee,
  squad: Utensils,
  budget: Wallet,
  late_night: Moon,
  date_night: Sparkles,
  chill: Wifi,
};

const MOOD_ICON_COLORS: Record<MoodId, string> = {
  cafes: "text-[#f6b17a]",
  squad: "text-[#d8b4fe]",
  budget: "text-[#4ade80]",
  late_night: "text-[#93c5fd]",
  date_night: "text-[#fda4af]",
  chill: "text-[#67e8f9]",
};

interface MoodGridProps {
  activeMood: MoodId | null;
  onSelectMood: (mood: MoodId | null) => void;
  circleItems: FriendsFeedItem[];
}

export function MoodGrid({ activeMood, onSelectMood, circleItems }: MoodGridProps) {
  return (
    <section className="px-4">
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-[14.5px] font-extrabold text-white">
          What&apos;s your mood today?
        </h2>
        {activeMood && (
          <button
            type="button"
            onClick={() => onSelectMood(null)}
            className="text-[11px] font-bold text-[#f47b86]"
          >
            Clear
          </button>
        )}
      </div>

      {/* 2×3 Dark Rounded Tiles inspired by Swiggy Dineout Media (50) */}
      <div className="grid grid-cols-3 gap-2">
        {DINEOUT_MOODS.map((mood) => {
          const active = activeMood === mood.id;
          const Icon = MOOD_ICONS[mood.id];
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
              className={`relative flex flex-col items-center justify-between rounded-2xl border px-2 pt-3 pb-2.5 text-center transition-all active:scale-[0.97] ${
                active
                  ? "border-[#f47b86] ring-1 ring-[#f47b86]/60"
                  : "border-white/8 hover:border-white/25"
              }`}
            >
              {friendSpots > 0 && (
                <span className="absolute top-1.5 right-1.5 rounded-full bg-black/50 px-1.5 py-[1px] text-[8.5px] font-extrabold text-[#4ade80]">
                  {friendSpots}
                </span>
              )}
              <span className="text-[11px] font-extrabold leading-tight text-white">
                {mood.label}
              </span>
              <span className="my-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white/8">
                <Icon className={`h-4.5 w-4.5 ${MOOD_ICON_COLORS[mood.id]}`} />
              </span>
              <span className="line-clamp-1 text-[9px] font-medium text-white/55">
                {friendSpots > 0
                  ? `${friendSpots} friend ${friendSpots === 1 ? "pick" : "picks"}`
                  : mood.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
