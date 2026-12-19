"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Coins,
  Moon,
  Sun,
} from "lucide-react";
import { VIT_COORDS } from "@/data/fixtureSlots";
import { getRestaurantById } from "@/lib/data";
import { fetchAvailableSlots, submitTableBooking } from "@/lib/dineout-api";
import { useDemoHref } from "@/lib/nav";
import {
  REDEEM_BLOCK_POINTS,
  REDEEM_BLOCK_RUPEES,
  canRedeemPoints,
  getPointsBalance,
} from "@/lib/points";
import { useSifarishStore } from "@/lib/store";
import type { AvailableSlotsPayload, DineoutSlot, SlotDeal } from "@/lib/types";

function formatDateTile(dateStr: string, idx: number) {
  const d = new Date(`${dateStr}T00:00:00`);
  return {
    month: d.toLocaleDateString("en-IN", { month: "short" }),
    num: d.toLocaleDateString("en-IN", { day: "numeric" }),
    day: idx === 0 ? "Today" : d.toLocaleDateString("en-IN", { weekday: "short" }),
    full: d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  };
}

const GUEST_OPTIONS = [1, 2, 3, 4, 5, 6];

function BookContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const demoHref = useDemoHref();

  const restaurant = getRestaurantById(id);
  const { pointsLedger, liveBooking, incognitoMode, addBooking } = useSifarishStore();

  const balance = getPointsBalance(pointsLedger);
  const redeemEligible = canRedeemPoints(balance);

  const [slotsPayload, setSlotsPayload] = useState<AvailableSlotsPayload | null>(null);
  const [simulatedSlots, setSimulatedSlots] = useState(true);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [guestCount, setGuestCount] = useState<number>(2);
  const [selectedSlot, setSelectedSlot] = useState<{
    slot: DineoutSlot;
    deal: SlotDeal;
  } | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [termsOpen, setTermsOpen] = useState(false);
  const [step, setStep] = useState<"select" | "summary">("select");
  const [usePoints, setUsePoints] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!restaurant) return;
    let active = true;
    const today = new Date().toISOString().slice(0, 10);
    setLoading(true);
    fetchAvailableSlots(restaurant, today, VIT_COORDS).then(({ payload, simulated }) => {
      if (!active) return;
      setSlotsPayload(payload);
      setSimulatedSlots(simulated);
      const firstDate = payload.slots[0]?.dateStr ?? today;
      setSelectedDate(firstDate);
      const firstFree = payload.slots.find(
        (s) => s.dateStr === firstDate && s.deals.some((d) => d.isFree !== false)
      );
      if (firstFree) {
        const deal = firstFree.deals.find((d) => d.isFree !== false);
        if (deal) setSelectedSlot({ slot: firstFree, deal });
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [restaurant]);

  const availableDates = useMemo(() => {
    if (!slotsPayload) return [];
    const seen = new Set<string>();
    const list: string[] = [];
    for (const s of slotsPayload.slots) {
      if (s.dateStr && !seen.has(s.dateStr)) {
        seen.add(s.dateStr);
        list.push(s.dateStr);
      }
    }
    return list;
  }, [slotsPayload]);

  const groupedSlots = useMemo(() => {
    if (!slotsPayload || !selectedDate) return [];
    const daySlots = slotsPayload.slots.filter((s) => s.dateStr === selectedDate);
    const groups = new Map<string, DineoutSlot[]>();
    for (const s of daySlots) {
      const key = s.slotGroupName || "Dinner";
      const arr = groups.get(key) ?? [];
      arr.push(s);
      groups.set(key, arr);
    }
    return Array.from(groups.entries());
  }, [slotsPayload, selectedDate]);

  if (!restaurant) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#0d0f12] p-6 text-center text-white">
        <p className="text-sm font-bold">Restaurant not found</p>
        <Link href={demoHref("/sifarish")} className="mt-3 text-sm font-bold text-[#1ba672]">
          Back to Sifarish
        </Link>
      </div>
    );
  }

  const activeDateIdx = Math.max(0, availableDates.indexOf(selectedDate));
  const firstMonthLabel = availableDates[0]
    ? formatDateTile(availableDates[0], 0).month
    : "Dec";
  const summaryDateInfo = selectedDate
    ? formatDateTile(selectedDate, activeDateIdx)
    : null;

  const handleConfirmBooking = async () => {
    if (!selectedSlot || submitting) return;
    setSubmitting(true);

    const pointsRedeemed = usePoints && redeemEligible ? REDEEM_BLOCK_POINTS : 0;
    const discountRupees = pointsRedeemed > 0 ? REDEEM_BLOCK_RUPEES : 0;

    const { booking } = await submitTableBooking({
      restaurant,
      slotId: selectedSlot.deal.slotId || selectedSlot.slot.slotId,
      itemId: selectedSlot.deal.itemId,
      reservationTime: selectedSlot.slot.reservationTime,
      displayTime: selectedSlot.slot.displayTime,
      dateStr: selectedSlot.slot.dateStr ?? selectedDate,
      guestCount,
      dealTitle: selectedSlot.deal.title ?? "Standard table booking",
      liveBooking,
      pointsRedeemed,
      discountRupees,
      coords: {
        latitude: slotsPayload?.latitude ?? VIT_COORDS.latitude,
        longitude: slotsPayload?.longitude ?? VIT_COORDS.longitude,
      },
    });

    addBooking({ ...booking, incognito: incognitoMode });
    setSubmitting(false);
    router.push(demoHref(`/booking/${booking.orderId}`));
  };

  /* ── STEP 2: Summary screen matching Media (38).jpg ── */
  if (step === "summary" && selectedSlot) {
    return (
      <div className="relative flex h-full flex-col bg-[#0d0f12] text-white">
        <header className="flex items-center gap-3 px-4 pt-4 pb-3">
          <button
            type="button"
            aria-label="Back to slots"
            onClick={() => setStep("select")}
            className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-[15.5px] font-extrabold leading-tight">
              {restaurant.name}
            </h1>
            <p className="text-[11.5px] text-white/60">
              {restaurant.area}, Vellore
            </p>
          </div>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 pt-2 pb-28 no-scrollbar">
          {/* 3-Column Summary Card matching Media (38).jpg */}
          <div className="overflow-hidden rounded-[22px] border border-white/10 bg-[#181b20]">
            <div className="p-4">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <p className="text-[15px] font-extrabold text-white">
                    {summaryDateInfo?.day ?? "Today"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/65">
                    {summaryDateInfo?.full ?? selectedDate}
                  </p>
                </div>
                <div>
                  <p className="text-[15px] font-extrabold text-white">
                    {selectedSlot.slot.slotGroupName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/65">
                    {selectedSlot.slot.displayTime}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[15px] font-extrabold text-white">
                    for {guestCount}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/65">
                    {guestCount === 1 ? "guest" : "guests"}
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-white/10 pt-3">
                <p className="text-[13.5px] font-extrabold text-white">
                  {restaurant.name}
                </p>
                <p className="text-[11.5px] text-white/60">
                  {restaurant.locality}, Vellore
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between bg-[#1ba672]/15 px-4 py-2.5 text-[11.5px] font-bold text-[#4ade80]">
              <span>
                {liveBooking && restaurant.mcpId
                  ? "Live Swiggy Dineout MCP booking"
                  : "Standard table booking · Cover charge FREE"}
              </span>
            </div>
          </div>

          {/* Sifarish Points Redeem Toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#181b20] p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fde047]/15 text-[#fde047]">
                <Coins className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-[13px] font-bold text-white">
                  Use {REDEEM_BLOCK_POINTS} Sifarish points
                </p>
                <p className="text-[11px] text-white/60">
                  {redeemEligible
                    ? `₹${REDEEM_BLOCK_RUPEES} off bill (${balance} pts available)`
                    : `Need ${REDEEM_BLOCK_POINTS} pts (${balance} pts available)`}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={!redeemEligible}
              onClick={() => setUsePoints((v) => !v)}
              aria-pressed={usePoints}
              className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors disabled:opacity-40 ${
                usePoints
                  ? "border-[#1ba672] bg-[#1ba672] text-white"
                  : "border-white/25 bg-[#111418] text-transparent"
              }`}
            >
              <Check className="h-4 w-4" />
            </button>
          </div>

          {/* Collapsible Restaurant Terms */}
          <button
            type="button"
            onClick={() => setTermsOpen((v) => !v)}
            className="flex w-full items-center justify-between border-y border-white/10 py-3.5 text-left text-[13px] font-bold text-white"
          >
            <span>Restaurant terms &amp; conditions</span>
            {termsOpen ? (
              <ChevronUp className="h-4 w-4 text-white/70" />
            ) : (
              <ChevronDown className="h-4 w-4 text-white/70" />
            )}
          </button>
          {termsOpen && (
            <ul className="list-disc space-y-1.5 pl-5 text-[11.5px] leading-relaxed text-white/65">
              <li>Please arrive within 15 minutes of your booked slot.</li>
              <li>Offer applies when paying via Swiggy Dineout at the venue.</li>
              <li>Free cancellation available anytime before arrival.</li>
            </ul>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-[#0d0f12] p-4">
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirmBooking}
            className="w-full rounded-2xl bg-[#1ba672] py-3.5 text-[14.5px] font-extrabold text-white transition-colors hover:bg-[#159363] disabled:opacity-70"
          >
            {submitting ? "Booking table..." : "Book your table for Free"}
          </button>
        </div>
      </div>
    );
  }

  /* ── STEP 1: Guests, Date, 4-col Slots matching Media (36–37).jpg ── */
  return (
    <div className="relative flex h-full flex-col bg-[#0d0f12] text-white">
      <header className="shrink-0 bg-[#0d0f12] px-4 pt-3 pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              aria-label="Back"
              onClick={() => router.back()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-[16px] font-black leading-tight">
                Book table
              </h1>
              <p className="truncate text-[11.5px] text-white/60">
                {restaurant.name}
              </p>
            </div>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              simulatedSlots
                ? "bg-white/10 text-white/70"
                : "bg-[#1ba672]/20 text-[#4ade80]"
            }`}
          >
            {loading ? "Loading..." : simulatedSlots ? "Fixture" : "Live MCP"}
          </span>
        </div>
        <div className="mt-2.5 rounded-xl bg-[#1ba672]/12 px-3 py-2 text-center text-[11px] font-bold text-[#4ade80]">
          Get instant confirmation · Earn +10 Sifarish pts after visit
        </div>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto px-4 pt-3 pb-28 no-scrollbar">
        {/* Horizontal Guest Selector Pills matching Media (36).jpg */}
        <section>
          <h2 className="text-[14px] font-extrabold text-white">
            Number of guest(s)
          </h2>
          <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {GUEST_OPTIONS.map((num) => {
              const active = guestCount === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setGuestCount(num)}
                  className={`flex h-11 min-w-[54px] shrink-0 items-center justify-center rounded-xl border text-[13.5px] font-extrabold transition-colors ${
                    active
                      ? "border-white/50 bg-[#2a2f38] text-white"
                      : "border-white/10 bg-[#181b20] text-white/75"
                  }`}
                >
                  {num === 6 ? "6+" : num}
                </button>
              );
            })}
          </div>
        </section>

        {/* Vertical Month Label + Rounded Date Tiles matching Media (36).jpg */}
        <section>
          <h2 className="text-[14px] font-extrabold text-white">
            When are you visiting?
          </h2>
          <div className="mt-2.5 flex items-stretch gap-2 overflow-x-auto pb-1 no-scrollbar">
            <span className="flex shrink-0 items-center justify-center rounded-xl bg-[#181b20] px-1.5 text-[10px] font-bold tracking-wider text-white/60 [writing-mode:vertical-rl] rotate-180">
              {firstMonthLabel}
            </span>
            {availableDates.map((dateStr, idx) => {
              const tile = formatDateTile(dateStr, idx);
              const active = dateStr === selectedDate;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => {
                    setSelectedDate(dateStr);
                    setSelectedSlot(null);
                  }}
                  className={`flex min-w-[68px] shrink-0 flex-col items-center justify-center rounded-2xl border py-2.5 transition-colors ${
                    active
                      ? "border-white/50 bg-[#2a2f38] text-white"
                      : "border-white/10 bg-[#181b20] text-white/70"
                  }`}
                >
                  <span className="text-[14px] font-black">{tile.num}</span>
                  <span className="mt-0.5 text-[10.5px] font-semibold">
                    {tile.day}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4-Column Slot Grid matching Media (36–37).jpg */}
        {loading ? (
          <div className="h-44 animate-pulse rounded-2xl bg-[#181b20]" />
        ) : (
          <div className="space-y-4">
            {groupedSlots.map(([groupName, slots]) => {
              const expanded = Boolean(expandedGroups[groupName]);
              const visibleSlots = expanded ? slots : slots.slice(0, 12);
              const Icon = groupName.toLowerCase().includes("dinner") ? Moon : Sun;

              return (
                <section
                  key={groupName}
                  className="rounded-2xl border border-white/10 bg-[#181b20] p-3.5"
                >
                  <div className="flex items-center gap-1.5 border-b border-white/10 pb-2.5">
                    <Icon className="h-4 w-4 text-white/80" />
                    <h3 className="text-[13.5px] font-extrabold text-white">
                      {groupName}
                    </h3>
                  </div>

                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {visibleSlots.map((slot) => {
                      const freeDeal = slot.deals.find((d) => d.isFree !== false);
                      const fallbackDeal = freeDeal ?? slot.deals[0];
                      if (!fallbackDeal) return null;
                      const isFree = Boolean(freeDeal);
                      const isSelected =
                        selectedSlot?.slot.slotId === slot.slotId &&
                        selectedSlot?.deal.itemId === fallbackDeal.itemId;

                      return (
                        <button
                          key={slot.slotId}
                          type="button"
                          disabled={!isFree}
                          onClick={() =>
                            setSelectedSlot({ slot, deal: fallbackDeal })
                          }
                          className={`flex flex-col items-center justify-center rounded-xl border py-2.5 text-[10.5px] font-bold transition-all disabled:opacity-35 ${
                            isSelected
                              ? "border-white/60 bg-[#2e343e] text-white shadow-sm"
                              : "border-white/10 bg-[#111418] text-white/80 hover:border-white/25"
                          }`}
                        >
                          <span>{slot.displayTime}</span>
                        </button>
                      );
                    })}
                  </div>

                  {slots.length > 12 && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedGroups((prev) => ({
                          ...prev,
                          [groupName]: !expanded,
                        }))
                      }
                      className="mt-3 flex w-full items-center justify-center gap-1 text-[11.5px] font-bold text-[#1ba672]"
                    >
                      <span>{expanded ? "Show fewer" : "View all slots"}</span>
                      {expanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* Booking Option Radio Card matching Media (37).jpg */}
        {selectedSlot && (
          <section className="space-y-2.5">
            <h2 className="text-[14px] font-extrabold text-white">
              Booking option for {selectedSlot.slot.displayTime}
            </h2>
            <div className="rounded-2xl border border-white/10 bg-[#181b20] p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/55">
                Regular Offer
              </p>
              <div className="mt-2.5 flex items-center gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#1ba672]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1ba672]" />
                </span>
                <div>
                  <p className="text-[13.5px] font-extrabold text-white">
                    Standard table booking
                  </p>
                  <p className="text-[11.5px] text-white/65">
                    Cover charge: <span className="font-bold text-[#4ade80]">FREE</span>
                  </p>
                </div>
              </div>
            </div>
            <p className="text-[10.5px] text-white/50">
              Coupons &amp; additional offers available during bill payment.
            </p>
          </section>
        )}
      </div>

      {/* Bottom Sticky Emerald CTA */}
      <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-[#0d0f12] p-4">
        <button
          type="button"
          disabled={!selectedSlot}
          onClick={() => setStep("summary")}
          className="w-full rounded-2xl bg-[#1ba672] py-3.5 text-[14.5px] font-extrabold text-white transition-colors hover:bg-[#159363] disabled:bg-[#252a32] disabled:text-white/40"
        >
          {selectedSlot ? "Proceed to book" : "Select a time slot"}
        </button>
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center bg-[#0d0f12] text-sm text-white/60">
          Loading slots...
        </div>
      }
    >
      <BookContent />
    </Suspense>
  );
}
