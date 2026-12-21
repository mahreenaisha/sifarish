"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  MoreVertical,
  Users,
} from "lucide-react";
import { useNonSifarishGuard } from "@/components/swiggy/SifarishDemoPrompt";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";

const BENEFITS = [
  {
    id: "instamart",
    pill: "Instamart",
    title: "Additional ₹50 OFF!",
    sub: "Get your fav munchies delivered in 10 minutes!",
    cta: "Order now",
    bg: "linear-gradient(135deg, #0b4fd6 0%, #1d75ff 100%)",
    emoji: "🍟",
    href: "/",
  },
  {
    id: "subway",
    pill: "Food",
    title: "Flat ₹150 OFF On ₹299",
    sub: "Enjoy Exclusive Student Rewards.",
    cta: "Order now",
    bg: "linear-gradient(135deg, #d9f99d 0%, #bef264 100%)",
    textDark: true,
    brand: "SUBWAY",
    href: "/collection/under-299",
  },
  {
    id: "dineout",
    pill: "Dineout",
    title: "Up To 20% OFF!",
    sub: "On dineout bills",
    cta: "Order now",
    bg: "linear-gradient(135deg, #3b0764 0%, #6b21a8 100%)",
    emoji: "🍰",
    href: "/sifarish",
  },
  {
    id: "one",
    pill: "Membership",
    title: "Free Deliveries At ₹1 & More!",
    sub: "Unlock student perks",
    cta: "Claim now",
    bg: "linear-gradient(135deg, #ffe4e6 0%, #ffedd5 100%)",
    textDark: true,
    brand: "one",
    href: "/cart",
  },
  {
    id: "bhim",
    pill: "UPI",
    title: "Extra ₹30 OFF",
    sub: "With BHIM payments",
    cta: "Order Now",
    bg: "linear-gradient(135deg, #f97316 0%, #fb923c 100%)",
    emoji: "🍕",
    href: "/payments",
  },
  {
    id: "scenes",
    pill: "Scenes",
    title: "Flat 10% OFF*",
    sub: "on Swiggy scenes",
    cta: "Claim now",
    bg: "linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)",
    textDark: true,
    brand: "scenes",
    href: "/",
  },
];

export default function StudentRewardsPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const guardNonSifarish = useNonSifarishGuard();
  const { studentRewardsVerified, verifyStudentRewards } = useSifarishStore();
  const verified = hydrated && studentRewardsVerified;

  return (
    <div
      onClickCapture={guardNonSifarish}
      className="flex h-full flex-col bg-[#f5f6f8]"
    >
      <div className="flex-1 overflow-y-auto pb-8 no-scrollbar">
        {/* Purple-to-coral wavy header matching Media (27).jpg */}
        <header
          style={{
            background:
              "linear-gradient(180deg, #2b135f 0%, #6e2170 48%, #d64e5a 100%)",
          }}
          className="relative px-4 pt-3 pb-10 text-center text-white"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              data-sifarish-entry="true"
              aria-label="Back"
              onClick={() => router.back()}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Student Rewards options"
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/90 hover:bg-white/10"
            >
              <MoreVertical className="h-4.5 w-4.5" />
            </button>
          </div>

          <h1 className="mt-1 text-[22px] font-black tracking-tight">
            Student Rewards
          </h1>
          <p className="mt-0.5 text-[12px] font-medium text-white/90">
            Vellore Institute of Technology (VIT)
          </p>

          <div className="mt-4 flex items-center justify-center gap-3 text-[52px] leading-none">
            <span>🎓</span>
            <span>📚</span>
          </div>

          {/* Wavy bottom cutout */}
          <svg
            viewBox="0 0 390 24"
            preserveAspectRatio="none"
            className="absolute inset-x-0 -bottom-[1px] h-5 w-full"
          >
            <path
              d="M0,12 C28,26 56,-2 86,12 C116,26 144,-2 174,12 C204,26 232,-2 262,12 C292,26 320,-2 350,12 C370,22 382,16 390,10 L390,24 L0,24 Z"
              fill="#f5f6f8"
            />
          </svg>
        </header>

        <div className="space-y-4 px-4 pt-3">
          {/* Verification Status / One-Tap Unlock Banner */}
          <div className="rounded-[20px] bg-white p-4 shadow-[0_3px_14px_rgba(2,6,12,0.06)]">
            {verified ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-action-green">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[13px] font-extrabold text-ink">
                      VIT Student ID verified
                    </p>
                    <p className="text-[11px] text-muted">
                      Sifarish campus circle unlocked
                    </p>
                  </div>
                </div>
                <Link
                  href="/sifarish"
                  data-sifarish-entry="true"
                  className="shrink-0 rounded-full bg-swiggy-orange px-3.5 py-1.5 text-[11px] font-extrabold text-white"
                >
                  Open
                </Link>
              </div>
            ) : (
              <div>
                <div className="flex items-start gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-swiggy-soft text-swiggy-orange">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-extrabold text-ink">
                      Verify your VIT college email
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-muted">
                      Unlocks exclusive student discounts &amp; your private Sifarish friend circle.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-sifarish-entry="true"
                  onClick={() => verifyStudentRewards()}
                  className="mt-3 w-full rounded-[12px] bg-swiggy-orange py-2.5 text-[13px] font-extrabold text-white shadow-sm hover:bg-swiggy-hover"
                >
                  Verify VIT Student ID (demo)
                </button>
              </div>
            )}
          </div>

          {/* Refer your friends card */}
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 rounded-[20px] bg-white px-4 py-3.5 text-left shadow-[0_3px_12px_rgba(2,6,12,0.05)]"
          >
            <div className="flex items-center gap-3">
              <span className="text-[30px]">🙌</span>
              <div>
                <h2 className="text-[14.5px] font-extrabold text-ink">
                  Refer your friends
                </h2>
                <p className="text-[11px] leading-snug text-muted">
                  Tell them about the exclusive benefits of the program!
                </p>
              </div>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-swiggy-orange text-white">
              <ChevronRight className="h-4 w-4" strokeWidth={2.8} />
            </span>
          </button>

          {/* Section Title */}
          <div className="flex items-center justify-center gap-2 pt-1">
            <span className="h-[1px] flex-1 bg-line" />
            <span className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink">
              Exclusive Benefits
            </span>
            <span className="h-[1px] flex-1 bg-line" />
          </div>

          {/* Featured Sifarish Card inside Student Rewards */}
          <Link
            href="/sifarish"
            data-sifarish-entry="true"
            className="block overflow-hidden rounded-[20px] bg-white shadow-[0_3px_14px_rgba(2,6,12,0.06)]"
          >
            <div
              style={{
                background:
                  "linear-gradient(120deg, #3b1764 0%, #832a6c 55%, #e15759 100%)",
              }}
              className="relative flex items-center justify-between px-4 py-4 text-white"
            >
              <div>
                <span className="rounded-full bg-black/35 px-2 py-0.5 text-[9.5px] font-bold">
                  Student Circle · NEW
                </span>
                <h3 className="mt-1.5 text-[18px] font-black leading-tight">
                  Sifarish
                </h3>
                <p className="mt-0.5 text-[11px] text-white/90">
                  See where your VIT friends ate &amp; earn Dineout points
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <Users className="h-6 w-6 text-white" />
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-2.5 text-[12px] font-extrabold text-swiggy-orange">
              <span>{verified ? "Open Sifarish" : "Verify to unlock Sifarish"}</span>
              <ChevronRight className="h-4 w-4" />
            </div>
          </Link>

          {/* 2-Column Benefits Grid matching Media (27-28) */}
          <div className="grid grid-cols-2 gap-3">
            {BENEFITS.map((b) => (
              <Link
                key={b.id}
                href={b.href}
                data-sifarish-entry={b.id === "dineout" ? "true" : undefined}
                className="flex flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_2px_10px_rgba(2,6,12,0.05)]"
              >
                <div
                  style={{ background: b.bg }}
                  className="relative flex h-[92px] flex-col items-center justify-center overflow-hidden px-2"
                >
                  <span className="absolute top-2 left-2 rounded-full bg-black/45 px-2 py-[1px] text-[9px] font-bold text-white">
                    {b.pill}
                  </span>
                  {b.brand ? (
                    <span
                      className={`text-[18px] font-black tracking-tight ${
                        b.brand === "one"
                          ? "lowercase text-[#ea580c]"
                          : b.brand === "scenes"
                            ? "text-[#db2777]"
                            : "text-[#15803d]"
                      }`}
                    >
                      {b.brand}
                    </span>
                  ) : (
                    <span className="text-[36px] leading-none">{b.emoji}</span>
                  )}
                  <svg
                    viewBox="0 0 180 14"
                    preserveAspectRatio="none"
                    className="absolute inset-x-0 -bottom-[1px] h-3 w-full"
                  >
                    <path d="M0,14 Q90,-4 180,14 Z" fill="#ffffff" />
                  </svg>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3 text-center">
                  <div>
                    <h3 className="text-[12.5px] font-extrabold leading-snug text-ink">
                      {b.title}
                    </h3>
                    <p className="mt-1 text-[10px] leading-snug text-muted">
                      {b.sub}
                    </p>
                  </div>
                  <span className="mt-2.5 inline-flex items-center justify-center gap-0.5 text-[11px] font-extrabold text-swiggy-orange">
                    {b.cta} <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <button
            type="button"
            className="block w-full pt-2 text-center text-[12px] font-extrabold text-swiggy-orange"
          >
            Frequently Asked Questions ›
          </button>
        </div>
      </div>
    </div>
  );
}
