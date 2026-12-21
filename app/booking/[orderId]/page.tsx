"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  Coins,
  MapPin,
  Phone,
  RefreshCw,
  Share2,
  Smartphone,
  Star,
  X,
} from "lucide-react";
import { RateSheet } from "@/components/RateSheet";
import { fetchBookingStatus } from "@/lib/dineout-api";
import { useDemoHref } from "@/lib/nav";
import { useSifarishStore } from "@/lib/store";
import { canRate } from "@/lib/verify";

function BookingContent() {
  const params = useParams<{ orderId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const demoHref = useDemoHref();
  const orderId = params.orderId;

  const {
    bookings,
    myRatings,
    currentUserId,
    updateBookingStatus,
    cancelBooking,
  } = useSifarishStore();

  const booking = bookings.find((b) => b.orderId === orderId);
  const [statusSource, setStatusSource] = useState<"live" | "simulated">(
    booking?.simulated ? "simulated" : "live"
  );
  const [refreshing, setRefreshing] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [rateOpen, setRateOpen] = useState(searchParams.get("rate") === "1");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("rate") === "1") {
      setRateOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!booking) return;
    let active = true;
    fetchBookingStatus(booking).then((res) => {
      if (!active) return;
      setStatusSource(res.simulated ? "simulated" : "live");
      if (
        res.status !== booking.status &&
        booking.status !== "completed" &&
        booking.status !== "cancelled"
      ) {
        updateBookingStatus(booking.orderId, res.status);
      }
    });
    return () => {
      active = false;
    };
  }, [booking?.orderId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleRefreshStatus = async () => {
    if (!booking || refreshing) return;
    setRefreshing(true);
    const res = await fetchBookingStatus(booking);
    setStatusSource(res.simulated ? "simulated" : "live");
    if (
      res.status !== booking.status &&
      booking.status !== "completed" &&
      booking.status !== "cancelled"
    ) {
      updateBookingStatus(booking.orderId, res.status);
    }
    setRefreshing(false);
  };

  if (!booking) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#0d0f12] p-6 text-center text-white">
        <p className="text-sm font-bold">Booking not found</p>
        <Link
          href={demoHref("/sifarish")}
          className="mt-3 text-sm font-bold text-[#1ba672]"
        >
          Back to Sifarish
        </Link>
      </div>
    );
  }

  const isCancelled = booking.status === "cancelled";
  const isCompleted = booking.status === "completed";
  const eligibleToRate = !isCancelled && canRate(booking.restaurantId, bookings);
  const existingRating = myRatings.find(
    (r) => r.userId === currentUserId && r.restaurantId === booking.restaurantId
  );

  return (
    <div className="relative flex h-full flex-col bg-[#0d0f12] text-white">
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-24 no-scrollbar">
        {/* Top Bar matching Media (39 / 45).jpg */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Back"
            onClick={() => router.push(demoHref("/sifarish"))}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                statusSource === "live"
                  ? "bg-[#1ba672]/20 text-[#4ade80]"
                  : "bg-white/10 text-white/70"
              }`}
            >
              {statusSource === "live" ? "Live MCP" : "Simulated"}
            </span>
            <button
              type="button"
              aria-label="Share ticket"
              onClick={async () => {
                const text = `Sifarish Dineout Booking · ${booking.restaurantName} on ${booking.reservationDate} at ${booking.displayTime} (${booking.guestCount} guests) · ID ${booking.orderId}`;
                try {
                  await navigator.clipboard.writeText(text);
                  setToast("Ticket details copied");
                } catch {
                  setToast("Ticket details ready (demo)");
                }
                setTimeout(() => setToast(null), 1800);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 hover:bg-white/10"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Status Glow Icon matching Media (39) & Media (45) */}
        <div className="mt-4 flex flex-col items-center text-center">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full ${
              isCancelled
                ? "bg-[#f43f5e] shadow-[0_0_48px_rgba(244,63,94,0.45)]"
                : "bg-[#1ba672] shadow-[0_0_48px_rgba(27,166,114,0.48)]"
            }`}
          >
            {isCancelled ? (
              <X className="h-8 w-8 text-white" strokeWidth={3} />
            ) : (
              <Check className="h-8 w-8 text-white" strokeWidth={3} />
            )}
          </div>
          <h1
            className={`mt-4 text-[22px] font-black tracking-tight ${
              isCancelled ? "text-[#fb7185]" : "text-[#4ade80]"
            }`}
          >
            {isCancelled
              ? "Booking cancelled"
              : isCompleted
                ? "Visit completed!"
                : "Your table is booked!"}
          </h1>
          <p className="mt-1 font-mono text-[10.5px] text-white/50">
            ID: {booking.orderId}
          </p>
        </div>

        {toast && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#1ba672] px-3.5 py-2.5 text-xs font-bold text-white">
            <span>{toast}</span>
            <Link href={demoHref("/sifarish/profile?tab=points")} className="underline">
              Points
            </Link>
          </div>
        )}

        {/* Perforated Ticket Card matching Media (39) & (45) */}
        <section className="relative mt-5 overflow-hidden rounded-[24px] border border-white/10 bg-[#181b20]">
          <div className="p-4">
            <span
              className={`text-[11px] font-extrabold ${
                isCancelled ? "text-[#fb7185]" : "text-[#4ade80]"
              }`}
            >
              {isCancelled
                ? "Cancelled"
                : isCompleted
                  ? "Completed"
                  : "Confirmed"}
            </span>

            <div className="mt-2 grid grid-cols-3 gap-2">
              <div>
                <p className="text-[15px] font-extrabold text-white">
                  {booking.reservationDate}
                </p>
                <p className="text-[10.5px] text-white/55">Date</p>
              </div>
              <div>
                <p className="text-[15px] font-extrabold text-white">
                  {booking.displayTime}
                </p>
                <p className="text-[10.5px] text-white/55">Time</p>
              </div>
              <div className="text-right">
                <p className="text-[15px] font-extrabold text-white">
                  for {booking.guestCount}
                </p>
                <p className="text-[10.5px] text-white/55">
                  {booking.guestCount === 1 ? "guest" : "guests"}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-extrabold text-white">
                  {booking.restaurantName}
                </p>
                <p className="truncate text-[11px] text-white/60">
                  {booking.dealTitle}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label="Call restaurant"
                  onClick={() => {
                    setToast(`Demo call · ${booking.restaurantName}`);
                    setTimeout(() => setToast(null), 1800);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#252a32] text-[#4ade80] hover:bg-[#323945]"
                >
                  <Phone className="h-3.5 w-3.5" />
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${booking.restaurantName}, Vellore`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open directions"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#252a32] text-[#4ade80] hover:bg-[#323945]"
                >
                  <MapPin className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Perforated Divider + Side Notches */}
          <div className="relative flex items-center px-4">
            <span className="absolute -left-2.5 h-5 w-5 rounded-full bg-[#0d0f12]" />
            <div className="w-full border-t border-dashed border-white/15" />
            <span className="absolute -right-2.5 h-5 w-5 rounded-full bg-[#0d0f12]" />
          </div>

          <div className="p-4">
            {booking.pointsRedeemed > 0 && (
              <div className="mb-3 flex justify-between rounded-xl bg-[#1ba672]/12 px-3 py-2 text-[11px] font-bold text-[#4ade80]">
                <span>Sifarish points redeemed</span>
                <span>-₹{booking.discountRupees} ({booking.pointsRedeemed} pts)</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleRefreshStatus}
              disabled={refreshing}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#252a32] py-2.5 text-[12px] font-bold text-white/85"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh booking status
            </button>
          </div>
        </section>

        {/* Rate After Visit Card (Sifarish verified loop) */}
        {!isCancelled && (
          <section className="mt-4 rounded-[22px] border border-white/10 bg-[#181b20] p-4">
            <div className="flex items-start justify-between gap-2.5">
              <div>
                <h2 className="text-[14.5px] font-extrabold text-white">
                  {isCompleted ? "How was your meal?" : "Rate after your visit"}
                </h2>
                <p className="mt-0.5 text-[11.5px] text-white/60">
                  {existingRating
                    ? `You rated ${existingRating.rating}★ (${existingRating.shared ? "shared" : "private"}).`
                    : "Verified Dineout visit unlocks a 1–5★ rating & +10 pts."}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fde047]/15 text-[#fde047]">
                <Coins className="h-4.5 w-4.5" />
              </span>
            </div>
            <button
              type="button"
              disabled={!eligibleToRate}
              onClick={() => setRateOpen(true)}
              className={`mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-[13px] font-extrabold transition-colors ${
                isCompleted
                  ? "bg-[#fc8019] text-white hover:bg-[#ea580c]"
                  : "border border-[#1ba672]/40 bg-[#1ba672]/15 text-[#4ade80]"
              }`}
            >
              <Star className="h-4 w-4 fill-current" />
              {existingRating ? "Update star rating" : "Rate your visit (+10 pts)"}
            </button>
          </section>
        )}

        {/* What to do next? Card matching Media (40–41).jpg */}
        {!isCancelled && (
          <section className="mt-4 overflow-hidden rounded-[22px] border border-white/10 bg-[#181b20]">
            <div className="space-y-3.5 p-4">
              <h2 className="text-[14px] font-extrabold text-white">
                What to do next?
              </h2>
              <div className="flex items-start gap-3">
                <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-white/75" />
                <p className="text-[12px] text-white/75">
                  Reach {booking.restaurantName} on the booked date and time.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-white/75" />
                <p className="text-[12px] text-white/75">
                  Pay your dining bill via Swiggy Dineout; your offer gets auto applied!
                </p>
              </div>
            </div>
            <div className="bg-[#5c4814]/65 px-4 py-2 text-center text-[11px] font-semibold text-[#fde68a]">
              You may have to wait for your table to get ready
            </div>
          </section>
        )}

        <Link
          href={demoHref(`/restaurant/${booking.restaurantId}`)}
          className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-[#181b20] px-4 py-3.5 text-[13.5px] font-extrabold text-white"
        >
          <span>View restaurant details</span>
          <ArrowRight className="h-4.5 w-4.5 text-white/75" />
        </Link>

        {/* Cancel Booking Trigger matching Media (41 & 43).jpg */}
        {!isCancelled && !isCompleted && (
          <div className="mt-4 flex items-center justify-between px-1 text-[12px]">
            <span className="text-white/60">Can&apos;t make it to the restaurant?</span>
            <button
              type="button"
              onClick={() => setCancelModalOpen(true)}
              className="font-extrabold text-[#4ade80] hover:underline"
            >
              Cancel booking
            </button>
          </div>
        )}
      </div>

      {/* Floating Emerald Done Button matching Media (39–45).jpg */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
        <button
          type="button"
          onClick={() => router.push(demoHref("/sifarish"))}
          className="pointer-events-auto rounded-2xl bg-[#1ba672] px-10 py-3 text-[13.5px] font-extrabold text-white shadow-[0_8px_28px_rgba(27,166,114,0.4)] hover:bg-[#159363]"
        >
          Done
        </button>
      </div>

      {/* Cancel Confirmation Modal matching Media (44).jpg */}
      <AnimatePresence>
        {cancelModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 md:absolute">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCancelModalOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative z-10 w-full max-w-[320px] rounded-[24px] border border-white/10 bg-[#1c2026] p-5 text-white shadow-2xl"
            >
              <h3 className="text-[16px] font-extrabold leading-snug">
                Are you sure you want to cancel this booking?
              </h3>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    cancelBooking(booking.orderId);
                    setCancelModalOpen(false);
                  }}
                  className="rounded-xl bg-[#2c313a] py-3 text-[13px] font-extrabold text-white"
                >
                  Yes, cancel
                </button>
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(false)}
                  className="rounded-xl bg-[#1ba672] py-3 text-[13px] font-extrabold text-white"
                >
                  Don&apos;t cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <RateSheet
        open={rateOpen}
        restaurantId={booking.restaurantId}
        restaurantName={booking.restaurantName}
        visitType="dineout"
        onClose={() => setRateOpen(false)}
        onSubmitted={({ earnedPoints, capReached, rating }) => {
          setToast(
            earnedPoints > 0
              ? `Rated ${rating}★ · +${earnedPoints} points!`
              : capReached
                ? `Rated ${rating}★ · Weekly cap (5/5) reached`
                : `Updated rating to ${rating}★`
          );
          setTimeout(() => setToast(null), 2500);
        }}
      />
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center bg-[#0d0f12] text-sm text-white/60">
          Loading booking...
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}
