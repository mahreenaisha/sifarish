"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  POINTS_PER_RATING,
  WEEKLY_RATING_CAP,
  countEarnedRatingsInWeek,
  getIsoWeekKey,
} from "./points";
import type { BookingRecord, PointsEntry, PrivacyMode, Visit } from "./types";

function getPreviousWeekKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 10);
  return getIsoWeekKey(d);
}

const INITIAL_LEDGER: PointsEntry[] = [
  {
    id: "seed-pts-1",
    restaurantId: "rest-2",
    restaurantName: "Zaitoon Katpadi",
    delta: 40,
    reason: "4 verified campus ratings (last month)",
    createdAt: "2026-11-28T14:00:00.000Z",
    weekKey: "2026-W48",
  },
  {
    id: "seed-pts-2",
    restaurantId: "rest-4",
    restaurantName: "Vellore Kitchen",
    delta: 50,
    reason: "5 verified Dineout ratings (earlier)",
    createdAt: "2026-12-04T19:30:00.000Z",
    weekKey: getPreviousWeekKey(),
  },
];

export interface SifarishState {
  sifarishOn: boolean;
  onboarded: boolean;
  onboardingStep: "idle" | "privacy" | "deck" | "shortlist";
  privacy: PrivacyMode;
  incognito: boolean;
  currentUserId: string;
  viewAsUserId: string | null;
  shortlist: string[];
  hidden: string[];
  bookings: BookingRecord[];
  myRatings: Visit[];
  pointsLedger: PointsEntry[];
  liveBooking: boolean;

  setSifarishOn: (on: boolean) => void;
  setOnboardingStep: (step: SifarishState["onboardingStep"]) => void;
  chooseInitialPrivacy: (privacy: PrivacyMode) => void;
  swipeRight: (restaurantId: string) => void;
  swipeLeft: (restaurantId: string) => void;
  finishDeck: () => void;
  dismissShortlist: () => void;
  setPrivacy: (privacy: PrivacyMode) => void;
  setIncognito: (incognito: boolean) => void;
  setCurrentUserId: (userId: string) => void;
  setViewAsUserId: (userId: string | null) => void;
  setLiveBooking: (live: boolean) => void;
  addBooking: (booking: BookingRecord) => void;
  updateBookingStatus: (orderId: string, status: BookingRecord["status"]) => void;
  fastForwardLatestBooking: () => BookingRecord | null;
  submitRating: (input: {
    restaurantId: string;
    restaurantName: string;
    rating: number;
    shared: boolean;
  }) => { earnedPoints: number; capReached: boolean; visit: Visit };
  resetDemo: () => void;
}

const DEFAULT_STATE = {
  sifarishOn: false,
  onboarded: false,
  onboardingStep: "idle" as const,
  privacy: "friends" as PrivacyMode,
  incognito: false,
  currentUserId: "me",
  viewAsUserId: null as string | null,
  shortlist: [] as string[],
  hidden: [] as string[],
  bookings: [] as BookingRecord[],
  myRatings: [] as Visit[],
  pointsLedger: INITIAL_LEDGER,
  liveBooking: false,
};

export const useSifarishStore = create<SifarishState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STATE,

      setSifarishOn: (on) => {
        const state = get();
        if (on && !state.onboarded) {
          set({ sifarishOn: true, onboardingStep: "privacy" });
          return;
        }
        set({ sifarishOn: on });
      },

      setOnboardingStep: (step) => set({ onboardingStep: step }),

      chooseInitialPrivacy: (privacy) =>
        set({
          privacy,
          onboardingStep: "deck",
        }),

      swipeRight: (restaurantId) =>
        set((s) => ({
          shortlist: s.shortlist.includes(restaurantId)
            ? s.shortlist
            : [...s.shortlist, restaurantId],
        })),

      swipeLeft: (restaurantId) =>
        set((s) => ({
          hidden: s.hidden.includes(restaurantId)
            ? s.hidden
            : [...s.hidden, restaurantId],
        })),

      finishDeck: () =>
        set({
          onboarded: true,
          onboardingStep: get().shortlist.length > 0 ? "shortlist" : "idle",
        }),

      dismissShortlist: () =>
        set({
          onboarded: true,
          onboardingStep: "idle",
        }),

      setPrivacy: (privacy) => set({ privacy }),

      setIncognito: (incognito) => set({ incognito }),

      setCurrentUserId: (currentUserId) =>
        set({
          currentUserId,
          viewAsUserId: null,
        }),

      setViewAsUserId: (viewAsUserId) => set({ viewAsUserId }),

      setLiveBooking: (liveBooking) => set({ liveBooking }),

      addBooking: (booking) =>
        set((s) => {
          const nextLedger =
            booking.pointsRedeemed > 0
              ? [
                  {
                    id: `redeem-${Date.now()}`,
                    restaurantId: booking.restaurantId,
                    restaurantName: booking.restaurantName,
                    delta: -booking.pointsRedeemed,
                    reason: `Redeemed ₹${booking.discountRupees} off Dineout booking`,
                    createdAt: new Date().toISOString(),
                    weekKey: getIsoWeekKey(),
                  },
                  ...s.pointsLedger,
                ]
              : s.pointsLedger;

          return {
            bookings: [booking, ...s.bookings],
            pointsLedger: nextLedger,
          };
        }),

      updateBookingStatus: (orderId, status) =>
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.orderId === orderId ? { ...b, status } : b
          ),
        })),

      fastForwardLatestBooking: () => {
        const state = get();
        const target =
          state.bookings.find((b) => b.status === "confirmed") ??
          state.bookings[0] ??
          null;
        if (!target) return null;

        set({
          bookings: state.bookings.map((b) =>
            b.orderId === target.orderId ? { ...b, status: "completed" } : b
          ),
        });

        return { ...target, status: "completed" };
      },

      submitRating: ({ restaurantId, restaurantName, rating, shared }) => {
        const state = get();
        const today = new Date().toISOString().slice(0, 10);
        const weekKey = getIsoWeekKey();
        const visit: Visit = {
          id: `my-visit-${Date.now()}`,
          userId: state.currentUserId,
          restaurantId,
          rating,
          date: today,
          shared,
        };

        const alreadyAwardedForThisRestaurantThisWeek = state.pointsLedger.some(
          (p) => p.restaurantId === restaurantId && p.delta > 0 && p.weekKey === weekKey
        );
        const earnedThisWeek = countEarnedRatingsInWeek(state.pointsLedger, weekKey);
        const capReached = earnedThisWeek >= WEEKLY_RATING_CAP;

        const earnedPoints =
          !capReached && !alreadyAwardedForThisRestaurantThisWeek
            ? POINTS_PER_RATING
            : 0;

        const nextLedger =
          earnedPoints > 0
            ? [
                {
                  id: `earn-${Date.now()}`,
                  restaurantId,
                  restaurantName,
                  delta: earnedPoints,
                  reason: `Verified rating (${rating}★)`,
                  createdAt: new Date().toISOString(),
                  weekKey,
                },
                ...state.pointsLedger,
              ]
            : state.pointsLedger;

        const filteredRatings = state.myRatings.filter(
          (r) => !(r.userId === state.currentUserId && r.restaurantId === restaurantId)
        );

        set({
          myRatings: [visit, ...filteredRatings],
          pointsLedger: nextLedger,
        });

        return {
          earnedPoints,
          capReached,
          visit,
        };
      },

      resetDemo: () => set({ ...DEFAULT_STATE }),
    }),
    {
      name: "sifarish-demo-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sifarishOn: state.sifarishOn,
        onboarded: state.onboarded,
        onboardingStep: state.onboardingStep,
        privacy: state.privacy,
        incognito: state.incognito,
        currentUserId: state.currentUserId,
        viewAsUserId: state.viewAsUserId,
        shortlist: state.shortlist,
        hidden: state.hidden,
        bookings: state.bookings,
        myRatings: state.myRatings,
        pointsLedger: state.pointsLedger,
        liveBooking: state.liveBooking,
      }),
    }
  )
);
