"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { computeCircleVerdict, formatRelativeDate } from "@/lib/feed";
import type { FriendRatingBadge } from "@/lib/feed";

interface CircleVerdictBarProps {
  ratings: FriendRatingBadge[];
  campusAvg: number;
  demoHref: (path: string) => string;
  compact?: boolean;
}

export function CircleVerdictBar({
  ratings,
  campusAvg,
  demoHref,
  compact = false,
}: CircleVerdictBarProps) {
  const verdict = computeCircleVerdict(ratings, campusAvg);
  if (verdict.count === 0 || verdict.avg === null) return null;

  const scorePct = (score: number) => Math.max(4, Math.min(96, ((score - 1) / 4) * 100));

  if (compact) {
    return (
      <div className="mt-2.5 rounded-xl border border-white/8 bg-white/[0.03] px-2.5 py-2">
        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <span className="truncate font-bold text-white/90">
            {verdict.verdictLabel}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-extrabold text-[#4ade80]">
            {verdict.avg.toFixed(1)}
            <Star className="h-2.5 w-2.5 fill-[#4ade80] text-[#4ade80]" />
            <span className="font-semibold text-white/45">circle</span>
          </span>
        </div>

        {/* 1–5★ Friend Score Rail */}
        <div className="relative mt-2 h-1.5 w-full rounded-full bg-white/10">
          <div
            className="h-full rounded-full"
            style={{
              width: `${scorePct(verdict.avg)}%`,
              background: "linear-gradient(90deg, #9b2c88 0%, #f47b86 55%, #4ade80 100%)",
            }}
          />
          {verdict.sortedRatings.slice(0, 5).map((r, idx) => (
            <span
              key={r.user.id}
              title={`${r.user.name} · ${r.rating}★`}
              style={{
                left: `calc(${scorePct(r.rating)}% - 4px)`,
                zIndex: 10 + idx,
              }}
              className={`absolute -top-[3px] h-3 w-3 rounded-full border-[1.5px] border-[#171320] shadow-xs ${
                r.rating >= 4.5
                  ? "bg-[#4ade80]"
                  : r.rating >= 4
                    ? "bg-[#fde047]"
                    : "bg-[#f47b86]"
              }`}
            />
          ))}
        </div>

        <div className="mt-1.5 flex items-center justify-between text-[9.5px] text-white/45">
          <span>
            {verdict.sortedRatings
              .slice(0, 2)
              .map((r) => `${r.user.name.split(" ")[0]} ${r.rating}★`)
              .join(" · ")}
            {verdict.count > 2 ? ` +${verdict.count - 2}` : ""}
          </span>
          {verdict.deltaVsCampus !== null && verdict.deltaVsCampus !== 0 && (
            <span
              className={`font-bold ${
                verdict.deltaVsCampus > 0 ? "text-[#4ade80]" : "text-[#f47b86]"
              }`}
            >
              {verdict.deltaVsCampus > 0 ? "+" : ""}
              {verdict.deltaVsCampus.toFixed(1)} vs VIT
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3.5 rounded-2xl border border-[#7b2a6e]/40 bg-[#130f1c] p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-extrabold tracking-wider text-[#f47b86] uppercase">
            Circle Verdict
          </p>
          <p className="mt-0.5 text-[12.5px] font-extrabold text-white">
            {verdict.verdictLabel}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="rounded-xl bg-[#1ba672]/18 px-2.5 py-1 text-center">
            <p className="inline-flex items-center gap-0.5 text-[12.5px] font-black text-[#4ade80]">
              {verdict.avg.toFixed(1)}
              <Star className="h-3 w-3 fill-[#4ade80] text-[#4ade80]" />
            </p>
            <p className="text-[9px] font-semibold text-white/55">Circle</p>
          </div>
          <div className="rounded-xl bg-white/6 px-2.5 py-1 text-center">
            <p className="text-[12.5px] font-black text-white/85">
              {campusAvg.toFixed(1)}★
            </p>
            <p className="text-[9px] font-semibold text-white/45">VIT</p>
          </div>
        </div>
      </div>

      {/* Interactive 1–5★ Friend Distribution Rail */}
      <div className="mt-4 px-1">
        <div className="relative h-2 w-full rounded-full bg-white/10">
          <div
            className="h-full rounded-full"
            style={{
              width: `${scorePct(verdict.avg)}%`,
              background: "linear-gradient(90deg, #6e2170 0%, #f47b86 52%, #4ade80 100%)",
            }}
          />
          {/* Campus avg tick */}
          <span
            title={`VIT campus avg ${campusAvg.toFixed(1)}★`}
            style={{ left: `${scorePct(campusAvg)}%` }}
            className="absolute -top-1 h-4 w-[2px] -translate-x-1/2 rounded-full bg-white/60"
          />
          {verdict.sortedRatings.map((item, idx) => (
            <Link
              key={item.user.id}
              href={demoHref(`/sifarish/user/${item.user.id}`)}
              title={`${item.user.name} · ${item.rating}★`}
              style={{
                left: `${scorePct(item.rating)}%`,
                zIndex: 10 + idx,
              }}
              className="absolute -top-2.5 -translate-x-1/2 rounded-full border-2 border-[#130f1c] transition-transform hover:z-30 hover:scale-115"
            >
              <UserAvatar user={item.user} size="xs" />
            </Link>
          ))}
        </div>
        <div className="mt-2.5 flex justify-between text-[9px] font-semibold text-white/35">
          <span>1★</span>
          <span>2★</span>
          <span>3★</span>
          <span>4★</span>
          <span>5★</span>
        </div>
      </div>

      {/* Clickable Friend Rating Chips */}
      <div className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
        {verdict.sortedRatings.map((item) => (
          <Link
            key={item.user.id}
            href={demoHref(`/sifarish/user/${item.user.id}`)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-[#1a1625] py-1 pr-2.5 pl-1 transition-colors hover:border-[#f47b86]/60"
          >
            <UserAvatar user={item.user} size="xs" />
            <span className="text-[10.5px] font-bold text-white">
              {item.user.name.split(" ")[0]}
            </span>
            <span className="text-[10.5px] font-extrabold text-[#fde047]">
              {item.rating}★
            </span>
            <span className="text-[9.5px] text-white/45">
              {formatRelativeDate(item.date)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
