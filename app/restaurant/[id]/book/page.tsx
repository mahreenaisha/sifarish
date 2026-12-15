"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Check,
  Coins,
  Minus,
  Plus,
  Users,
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

function formatDateChip(dateStr: string): { day: string; num: string } {
  const d = new Date(`${dateStr}T00:00:00`);
  return {
    day: d.toLocaleDateString("en-IN", { weekday: "short" }),
    num: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
  };
}

function BookContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const demoHref = useDemoHref();

  const restaurant = getRestaurantById(id);
  const { pointsLedger, liveBooking, addBooking } = useSifarishStore();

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
  const [confirmOpen, setConfirmOpen] = useState(false);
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
      <main className="p-6 text-center">
        <p className="text-sm font-bold text-ink">Restaurant not found</p>
        <Link href={demoHref("/")} className="mt-3 inline-block text-sm font-bold text-swiggy">
          Back to Home
        </Link>
      </main>
    );
  }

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
      dealTitle: selectedSlot.deal.title ?? "Free Table Reservation",
      liveBooking,
      pointsRedeemed,
      discountRupees,
      coords: {
        latitude: slotsPayload?.latitude ?? VIT_COORDS.latitude,
        longitude: slotsPayload?.longitude ?? VIT_COORDS.longitude,
      },
    });

    addBooking(booking);
    setSubmitting(false);
    setConfirmOpen(false);
    router.push(demoHref(`/booking/${booking.orderId}`));
  };

  return (
    <main className="min-h-full bg-surface pb-28">
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white px-4 py-3">
        <Link
          href={demoHref(`/restaurant/${restaurant.id}`)}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          {restaurant.name}
        </Link>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            simulatedSlots
              ? "bg-surface text-muted border border-line"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {loading ? "Loading..." : simulatedSlots ? "Simulated" : "Live MCP"}
        </span>
      </div>

      <div className="space-y-4 p-4">
        {/* Guest Count Stepper */}
        <section className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-swiggy-soft text-swiggy">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-ink">Guests</h2>
                <p className="text-xs font-medium text-muted">
                  {guestCount === 1 ? "Just me" : `${guestCount} people`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease guests"
                disabled={guestCount <= 1}
                onClick={() => setGuestCount((g) => Math.max(1, g - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-7 text-center text-sm font-extrabold text-ink">
                {guestCount}
              </span>
              <button
                type="button"
                aria-label="Increase guests"
                disabled={guestCount >= 20}
                onClick={() => setGuestCount((g) => Math.min(20, g + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 7-Day Date Strip */}
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-muted">
            <Calendar className="h-3.5 w-3.5 text-swiggy" />
            <span>Pick a day</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {availableDates.map((dateStr, idx) => {
              const { day, num } = formatDateChip(dateStr);
              const active = dateStr === selectedDate;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => {
                    setSelectedDate(dateStr);
                    setSelectedSlot(null);
                  }}
                  className={`shrink-0 rounded-2xl border px-3.5 py-2 text-center transition-colors ${
                    active
                      ? "border-swiggy bg-swiggy text-white"
                      : "border-line bg-white text-ink"
                  }`}
                >
                  <div className="text-[11px] font-bold">
                    {idx === 0 ? "Today" : day}
                  </div>
                  <div
                    className={`text-xs font-semibold ${
                      active ? "text-white/90" : "text-muted"
                    }`}
                  >
                    {num}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Slots grouped by Breakfast / Lunch / Dinner */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-2xl bg-white p-4" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {groupedSlots.map(([groupName, slots]) => (
              <section
                key={groupName}
                className="rounded-2xl border border-line bg-white p-4"
              >
                <h3 className="text-sm font-extrabold text-ink">{groupName}</h3>
                <div className="mt-3 space-y-2.5">
                  {slots.map((slot) => {
                    const freeDeals = slot.deals.filter((d) => d.isFree !== false);
                    const paidDeals = slot.deals.filter((d) => d.isFree === false);
                    const orderedDeals = [...freeDeals, ...paidDeals];

                    return (
                      <div key={slot.slotId} className="space-y-1.5">
                        <div className="flex flex-wrap gap-2">
                          {orderedDeals.map((deal) => {
                            const isFree = deal.isFree !== false;
                            const isSelected =
                              selectedSlot?.slot.slotId === slot.slotId &&
                              selectedSlot?.deal.itemId === deal.itemId;

                            if (!isFree) {
                              return (
                                <button
                                  key={deal.itemId}
                                  type="button"
                                  disabled
                                  title="Paid prebook, not in demo"
                                  className="rounded-xl border border-dashed border-line bg-surface px-3 py-2 text-left opacity-55"
                                >
                                  <div className="text-xs font-bold text-ink">
                                    {slot.displayTime}
                                  </div>
                                  <div className="text-[10px] font-medium text-muted">
                                    Paid prebook, not in demo
                                  </div>
                                </button>
                              );
                            }

                            return (
                              <button
                                key={deal.itemId}
                                type="button"
                                onClick={() => setSelectedSlot({ slot, deal })}
                                className={`rounded-xl border px-3 py-2 text-left transition-all ${
                                  isSelected
                                    ? "border-swiggy bg-swiggy-soft ring-2 ring-swiggy/25"
                                    : "border-line bg-white hover:border-swiggy/50"
                                }`}
                              >
                                <div className="text-xs font-extrabold text-ink">
                                  {slot.displayTime}
                                </div>
                                <div className="text-[10px] font-bold text-swiggy">
                                  {deal.discountPercentage
                                    ? `${deal.discountPercentage}% off · Free`
                                    : "Free booking"}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Continue CTA */}
      <div className="sticky bottom-0 z-20 border-t border-line bg-white p-4">
        <button
          type="button"
          disabled={!selectedSlot}
          onClick={() => setConfirmOpen(true)}
          className="w-full rounded-2xl bg-swiggy py-3.5 text-sm font-bold text-white transition-colors hover:bg-swiggy-hover disabled:bg-[#d6d0ca]"
        >
          {selectedSlot
            ? `Review ${selectedSlot.slot.displayTime} · ${guestCount === 1 ? "Just me" : `${guestCount} guests`}`
            : "Select a free time slot"}
        </button>
      </div>

      {/* Confirm Sheet */}
      <AnimatePresence>
        {confirmOpen && selectedSlot && (
          <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !submitting && setConfirmOpen(false)}
              className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              className="relative z-10 w-full max-w-[390px] rounded-t-3xl bg-white p-6 shadow-2xl md:rounded-3xl"
            >
              <span className="rounded-full bg-swiggy-soft px-2.5 py-0.5 text-[11px] font-bold text-swiggy">
                {liveBooking && restaurant.mcpId ? "Live Swiggy Dineout" : "Simulated Booking"}
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-ink">
                Confirm your table
              </h2>

              <div className="mt-3 space-y-2 rounded-2xl border border-line bg-surface p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted">Restaurant</span>
                  <span className="font-bold text-ink">{restaurant.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">When</span>
                  <span className="font-bold text-ink">
                    {selectedSlot.slot.dateStr} · {selectedSlot.slot.displayTime}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Guests</span>
                  <span className="font-bold text-ink">
                    {guestCount === 1 ? "Just me (1)" : `${guestCount} guests`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Offer</span>
                  <span className="font-bold text-swiggy">
                    {selectedSlot.deal.title ?? "Free reservation"}
                  </span>
                </div>
              </div>

              {/* Points Redemption Toggle */}
              <div className="mt-3 rounded-2xl border border-line bg-white p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Coins className="h-4 w-4 text-swiggy" />
                    <div>
                      <p className="text-xs font-bold text-ink">
                        Use {REDEEM_BLOCK_POINTS} Sifarish points
                      </p>
                      <p className="text-[11px] text-muted">
                        {redeemEligible
                          ? `₹${REDEEM_BLOCK_RUPEES} off bill (simulated · you have ${balance} pts)`
                          : `Need ${REDEEM_BLOCK_POINTS} pts (you have ${balance} pts)`}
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
                        ? "border-swiggy bg-swiggy text-white"
                        : "border-line bg-surface text-transparent"
                    }`}
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setConfirmOpen(false)}
                  className="rounded-2xl border border-line px-4 py-3.5 text-sm font-bold text-ink"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmBooking}
                  className="flex-1 rounded-2xl bg-swiggy py-3.5 text-sm font-bold text-white transition-colors hover:bg-swiggy-hover disabled:opacity-70"
                >
                  {submitting ? "Booking..." : "Confirm booking"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted">Loading slots...</div>}>
      <BookContent />
    </Suspense>
  );
}
