"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  RefreshCw,
  Star,
} from "lucide-react";
import { RateSheet } from "@/components/RateSheet";
import { fetchBookingStatus } from "@/lib/dineout-api";
import { useDemoHref } from "@/lib/nav";
import { useSifarishStore } from "@/lib/store";
import { canRate } from "@/lib/verify";

function BookingContent() {
  const params = useParams<{ orderId: string }>();
  const searchParams = useSearchParams();
  const demoHref = useDemoHref();
  const orderId = params.orderId;

  const { bookings, myRatings, currentUserId, updateBookingStatus } =
    useSifarishStore();

  const booking = bookings.find((b) => b.orderId === orderId);
  const [statusSource, setStatusSource] = useState<"live" | "simulated">(
    booking?.simulated ? "simulated" : "live"
  );
  const [refreshing, setRefreshing] = useState(false);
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
      if (res.status !== booking.status && booking.status !== "completed") {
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
    if (res.status !== booking.status && booking.status !== "completed") {
      updateBookingStatus(booking.orderId, res.status);
    }
    setRefreshing(false);
  };

  if (!booking) {
    return (
      <main className="p-6 text-center">
        <p className="text-sm font-bold text-ink">Booking not found</p>
        <Link href={demoHref("/")} className="mt-3 inline-block text-sm font-bold text-swiggy">
          Back to Home
        </Link>
      </main>
    );
  }

  const eligibleToRate = canRate(booking.restaurantId, bookings);
  const existingRating = myRatings.find(
    (r) => r.userId === currentUserId && r.restaurantId === booking.restaurantId
  );

  return (
    <main className="min-h-full bg-surface pb-10">
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white px-4 py-3">
        <Link
          href={demoHref("/")}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Home
        </Link>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            statusSource === "live"
              ? "bg-emerald-50 text-emerald-700"
              : "border border-line bg-surface text-muted"
          }`}
        >
          {statusSource === "live" ? "Live MCP status" : "Simulated"}
        </span>
      </div>

      <div className="space-y-4 p-4">
        {toast && (
          <div className="flex items-center justify-between rounded-2xl bg-ink px-4 py-3 text-xs font-bold text-white shadow">
            <span>{toast}</span>
            <Link href={demoHref("/points")} className="text-swiggy underline">
              View points
            </Link>
          </div>
        )}

        {/* Success Card */}
        <section className="rounded-3xl border border-line bg-white p-5 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <span className="mt-3 inline-block rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
            {booking.status === "completed" ? "Visit completed" : "Table confirmed"}
          </span>
          <h1 className="mt-2 text-xl font-extrabold text-ink">
            {booking.restaurantName}
          </h1>
          <p className="mt-1 text-xs font-medium text-muted">
            Order ID: <span className="font-mono font-bold text-ink">{booking.orderId}</span>
          </p>

          <div className="mt-4 space-y-2 rounded-2xl bg-surface p-3.5 text-left text-xs">
            <div className="flex justify-between">
              <span className="text-muted">Date &amp; time</span>
              <span className="font-bold text-ink">
                {booking.reservationDate} · {booking.displayTime}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Guests</span>
              <span className="font-bold text-ink">
                {booking.guestCount === 1 ? "Just me (1)" : `${booking.guestCount} guests`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Offer</span>
              <span className="font-bold text-swiggy">{booking.dealTitle}</span>
            </div>
            {booking.pointsRedeemed > 0 && (
              <div className="flex justify-between border-t border-line pt-2 text-emerald-700">
                <span className="font-semibold">Sifarish points (simulated)</span>
                <span className="font-extrabold">
                  -₹{booking.discountRupees} ({booking.pointsRedeemed} pts)
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleRefreshStatus}
            disabled={refreshing}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-ink"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh booking status
          </button>
        </section>

        {/* Rate After Visit Card */}
        <section className="rounded-3xl border border-line bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-ink">
                {booking.status === "completed"
                  ? "How was your meal?"
                  : "Rate after your visit"}
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {existingRating
                  ? `You rated ${existingRating.rating}★ (${existingRating.shared ? "shared with friends" : "private"}).`
                  : "Verified Dineout visit unlocks a 1–5 star rating and +10 Sifarish points."}
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-swiggy-soft text-swiggy">
              <Coins className="h-4 w-4" />
            </span>
          </div>

          <button
            type="button"
            disabled={!eligibleToRate}
            onClick={() => setRateOpen(true)}
            className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold transition-colors ${
              booking.status === "completed"
                ? "bg-swiggy text-white hover:bg-swiggy-hover"
                : "border border-swiggy/40 bg-swiggy-soft text-swiggy hover:bg-swiggy-soft/80"
            }`}
          >
            <Star className="h-4 w-4 fill-current" />
            {existingRating ? "Update star rating" : "Rate your visit (+10 pts)"}
          </button>
        </section>
      </div>

      <RateSheet
        open={rateOpen}
        restaurantId={booking.restaurantId}
        restaurantName={booking.restaurantName}
        onClose={() => setRateOpen(false)}
        onSubmitted={({ earnedPoints, capReached, rating }) => {
          setToast(
            earnedPoints > 0
              ? `Rated ${rating}★ · +${earnedPoints} points!`
              : capReached
                ? `Rated ${rating}★ · Weekly cap (5/5) reached`
                : `Updated rating to ${rating}★`
          );
        }}
      />
    </main>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted">Loading booking...</div>}>
      <BookingContent />
    </Suspense>
  );
}
