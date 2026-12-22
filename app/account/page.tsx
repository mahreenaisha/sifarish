"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Crown,
  FileText,
  GraduationCap,
  MapPin,
  MoreVertical,
  RefreshCcw,
  Ticket,
  TrainFront,
  Wallet,
} from "lucide-react";
import { GroupedCard } from "@/components/swiggy/GroupedCardList";
import { useNonSifarishGuard } from "@/components/swiggy/SifarishDemoPrompt";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import { getUserById } from "@/lib/data";
import { resolveUserProfile } from "@/lib/feed";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";

const QUICK_TILES = [
  { id: "addr", label: "Saved\nAddress", icon: MapPin, href: "/cart" },
  { id: "pay", label: "Payment\nModes", icon: Wallet, href: "/payments" },
  { id: "refund", label: "My\nRefunds", icon: RefreshCcw, href: "/account" },
  { id: "money", label: "Swiggy\nMoney", icon: CreditCard, href: "/payments" },
];

export default function AccountPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const guardNonSifarish = useNonSifarishGuard();
  const { currentUserId, studentRewardsVerified, profileOverrides, likedRestaurantIds } = useSifarishStore();
  const user = resolveUserProfile(
    getUserById(hydrated ? currentUserId : "me"),
    hydrated ? profileOverrides[currentUserId] : undefined
  );
  const isVerified = hydrated && studentRewardsVerified;
  const likedCount = hydrated ? (likedRestaurantIds?.[currentUserId] ?? []).length : 0;

  const menuRows = [
    { id: "hdfc", label: "Swiggy HDFC Bank Credit Card", icon: CreditCard, href: "/payments" },
    { id: "vouchers", label: "My Vouchers", icon: Ticket, href: "/collection/under-299" },
    {
      id: "partner",
      label: "Partner Rewards",
      badge: "NEW",
      icon: Crown,
      href: "/student-rewards",
    },
    { id: "stmt", label: "Account Statements", icon: FileText, href: "/account" },
    { id: "train", label: "Order Food on Train", icon: TrainFront, href: "/" },
    { id: "corp", label: "Corporate Rewards", icon: Briefcase, href: "/account" },
    {
      id: "student",
      label: "Student Rewards",
      subBadge: isVerified ? "VERIFIED" : "UNLOCK",
      icon: GraduationCap,
      href: "/student-rewards",
      sifarishEntry: true,
    },
    {
      id: "saved",
      label: "Liked on Sifarish",
      subBadge: likedCount > 0 ? `${likedCount}` : undefined,
      icon: Bookmark,
      href: "/sifarish/profile?tab=liked",
      sifarishEntry: true,
    },
  ];

  return (
    <div
      onClickCapture={guardNonSifarish}
      className="relative flex h-full flex-col bg-canvas"
    >
      <div className="flex-1 overflow-y-auto pb-20 no-scrollbar">
        {/* Crimson-coral curved header matching Media (26).jpg */}
        <header
          style={{
            background:
              "linear-gradient(145deg, #d85a38 0%, #bf3c4d 58%, #9d2754 100%)",
          }}
          className="rounded-b-[28px] px-4 pt-3 pb-7 text-white"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              data-sifarish-entry="true"
              aria-label="Back"
              onClick={() => router.push("/")}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Help"
                className="rounded-full bg-black/20 px-3 py-1 text-[11.5px] font-bold"
              >
                Help
              </button>
              <button
                type="button"
                aria-label="Account options"
                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/10"
              >
                <MoreVertical className="h-4.5 w-4.5 text-white/90" />
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3.5">
            <UserAvatar
              user={user}
              size="lg"
              className="border-2 border-white/60 shadow-sm"
            />
            <div className="min-w-0">
              <h1 className="truncate text-[21px] font-black tracking-tight">
                {user?.name ?? "Aanya"}
              </h1>
              <p className="mt-0.5 text-[11.5px] font-medium text-white/85">
                +91 · 98••• •••81
              </p>
              <p className="truncate text-[11.5px] font-medium text-white/85">
                {user?.handle ? `${user.handle.slice(1)}@vitstudent.ac.in` : "aanya@vitstudent.ac.in"}
              </p>
            </div>
          </div>
        </header>

        <div className="space-y-3.5 px-3.5 pt-3.5">
          {/* Swiggy One Active Card */}
          <GroupedCard className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[18px] font-black lowercase leading-none tracking-tight text-[#ea580c]">
                    one
                  </span>
                  <span className="rounded-full bg-action-green px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
                    Active
                  </span>
                </div>
                <p className="mt-2 text-[14.5px] font-extrabold text-ink">
                  ₹105 saved in 55 days
                </p>
                <p className="text-[11.5px] text-muted">
                  Explore all Swiggy One benefits
                </p>
              </div>
              <ChevronDown className="h-4.5 w-4.5 text-muted" />
            </div>
          </GroupedCard>

          {/* 4 Quick Action Tiles */}
          <div className="grid grid-cols-4 gap-2">
            {QUICK_TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.id}
                  href={tile.href}
                  className="flex flex-col items-start justify-between rounded-[16px] bg-white p-2.5 shadow-[0_2px_8px_rgba(2,6,12,0.04)]"
                >
                  <Icon className="h-4.5 w-4.5 text-ink" strokeWidth={1.9} />
                  <span className="mt-2 whitespace-pre-line text-[10.5px] font-semibold leading-tight text-ink-soft">
                    {tile.label}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Grouped Menu List */}
          <GroupedCard>
            {menuRows.map((row) => {
              const Icon = row.icon;
              return (
                <Link
                  key={row.id}
                  href={row.href}
                  data-sifarish-entry={"sifarishEntry" in row && row.sifarishEntry ? "true" : undefined}
                  className="flex items-center justify-between gap-3 border-b border-divider px-4 py-3.5 transition-colors last:border-b-0 hover:bg-surface"
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`h-4.5 w-4.5 ${
                        row.id === "student" ? "text-swiggy-orange" : "text-ink-soft"
                      }`}
                      strokeWidth={1.9}
                    />
                    <span className="text-[13px] font-semibold text-ink">
                      {row.label}
                    </span>
                    {row.badge && (
                      <span className="rounded bg-swiggy-orange px-1.5 py-[1px] text-[9px] font-black text-white">
                        {row.badge}
                      </span>
                    )}
                    {row.subBadge && (
                      <span
                        className={`rounded px-1.5 py-[1px] text-[8.5px] font-black ${
                          isVerified
                            ? "bg-mint-soft text-action-green"
                            : "bg-swiggy-soft text-swiggy-orange"
                        }`}
                      >
                        {row.subBadge}
                      </span>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted" />
                </Link>
              );
            })}
          </GroupedCard>
        </div>
      </div>

      {/* Floating BROWSE PAST ORDERS pill matching Media (26).jpg */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
        <Link
          href="/sifarish"
          data-sifarish-entry="true"
          className="pointer-events-auto rounded-full bg-[#0d1016] px-5 py-2.5 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-lg"
        >
          Open Sifarish
        </Link>
      </div>
    </div>
  );
}
