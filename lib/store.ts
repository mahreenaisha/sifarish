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

const INITIAL_FRIENDS = ["riya", "arjun", "dev", "meera", "zain", "tara"];
const INITIAL_REQUESTS = ["neha", "rohan"];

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
  studentRewardsVerified: boolean;
  modeChosen: boolean;
  privacy: PrivacyMode; // "private" = accepted friends only, "public" = all VIT Vellore students
  currentUserId: string;
  viewAsUserId: string | null;
  friendIds: string[];
  incomingRequests: string[];
  sentRequests: string[];
  bookings: BookingRecord[];
  myRatings: Visit[];
  pointsLedger: PointsEntry[];
  liveBooking: boolean;

  verifyStudentRewards: () => void;
  chooseAccountMode: (privacy: PrivacyMode) => void;
  setPrivacy: (privacy: PrivacyMode) => void;
  setCurrentUserId: (userId: string) => void;
  setViewAsUserId: (userId: string | null) => void;
  setLiveBooking: (live: boolean) => void;
  acceptFriendRequest: (userId: string) => void;
  declineFriendRequest: (userId: string) => void;
  removeFriend: (userId: string) => void;
  sendFriendRequest: (userId: string) => void;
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
  studentRewardsVerified: false,
  modeChosen: false,
  privacy: "private" as PrivacyMode,
  currentUserId: "me",
  viewAsUserId: null as string | null,
  friendIds: INITIAL_FRIENDS,
  incomingRequests: INITIAL_REQUESTS,
  sentRequests: [] as string[],
  bookings: [] as BookingRecord[],
  myRatings: [] as Visit[],
  pointsLedger: INITIAL_LEDGER,
  liveBooking: false,
};

export const useSifarishStore = create<SifarishState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STATE,

      verifyStudentRewards: () => set({ studentRewardsVerified: true }),

      chooseAccountMode: (privacy) => set({ privacy, modeChosen: true }),

      setPrivacy: (privacy) => set({ privacy }),

      setCurrentUserId: (currentUserId) =>
        set({
          currentUserId,
          viewAsUserId: null,
          friendIds: currentUserId === "newbie" ? [] : INITIAL_FRIENDS,
        }),

      setViewAsUserId: (viewAsUserId) => set({ viewAsUserId }),

      setLiveBooking: (liveBooking) => set({ liveBooking }),

      acceptFriendRequest: (userId) =>
        set((s) => ({
          incomingRequests: s.incomingRequests.filter((id) => id !== userId),
          friendIds: s.friendIds.includes(userId) ? s.friendIds : [...s.friendIds, userId],
        })),

      declineFriendRequest: (userId) =>
        set((s) => ({
          incomingRequests: s.incomingRequests.filter((id) => id !== userId),
        })),

      removeFriend: (userId) =>
        set((s) => ({
          friendIds: s.friendIds.filter((id) => id !== userId),
        })),

      sendFriendRequest: (userId) =>
        set((s) => ({
          sentRequests: s.sentRequests.includes(userId)
            ? s.sentRequests
            : [...s.sentRequests, userId],
        })),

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
      name: "sifarish-demo-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        studentRewardsVerified: state.studentRewardsVerified,
        modeChosen: state.modeChosen,
        privacy: state.privacy,
        currentUserId: state.currentUserId,
        viewAsUserId: state.viewAsUserId,
        friendIds: state.friendIds,
        incomingRequests: state.incomingRequests,
        sentRequests: state.sentRequests,
        bookings: state.bookings,
        myRatings: state.myRatings,
        pointsLedger: state.pointsLedger,
        liveBooking: state.liveBooking,
      }),
    }
  )
);
