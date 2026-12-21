"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { SEED_LIKES } from "./data";
import {
  POINTS_PER_RATING,
  WEEKLY_RATING_CAP,
  countEarnedRatingsInWeek,
  getIsoWeekKey,
} from "./points";
import type {
  BookingRecord,
  PointsEntry,
  PrivacyMode,
  UserProfileOverride,
  Visit,
  VisitType,
} from "./types";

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

export interface DeliveryOrderRecord {
  orderId: string;
  restaurantId: string;
  restaurantName: string;
  totalRupees: number;
  itemCount: number;
  incognito?: boolean;
  createdAt: string;
}

export interface SifarishState {
  studentRewardsVerified: boolean;
  modeChosen: boolean;
  privacy: PrivacyMode; // "private" = accepted friends only, "public" = all VIT Vellore students
  incognitoMode: boolean; // temporary stealth toggle: hides session bookings/orders/ratings
  currentUserId: string;
  viewAsUserId: string | null;
  friendIds: string[];
  incomingRequests: string[];
  sentRequests: string[];
  profileOverrides: Record<string, UserProfileOverride>;
  likedRestaurantIds: Record<string, string[]>;
  bookings: BookingRecord[];
  deliveryOrders: DeliveryOrderRecord[];
  myRatings: Visit[];
  pointsLedger: PointsEntry[];
  liveBooking: boolean;

  verifyStudentRewards: () => void;
  chooseAccountMode: (privacy: PrivacyMode) => void;
  setPrivacy: (privacy: PrivacyMode) => void;
  setIncognitoMode: (on: boolean) => void;
  setCurrentUserId: (userId: string) => void;
  setViewAsUserId: (userId: string | null) => void;
  setLiveBooking: (live: boolean) => void;
  updateProfile: (patch: UserProfileOverride) => void;
  toggleLikeRestaurant: (restaurantId: string) => boolean;
  acceptFriendRequest: (userId: string) => void;
  declineFriendRequest: (userId: string) => void;
  removeFriend: (userId: string) => void;
  sendFriendRequest: (userId: string) => void;
  addBooking: (booking: BookingRecord) => void;
  cancelBooking: (orderId: string) => void;
  updateBookingStatus: (orderId: string, status: BookingRecord["status"]) => void;
  recordDeliveryOrder: (order: DeliveryOrderRecord) => void;
  fastForwardLatestBooking: () => BookingRecord | null;
  toggleRatingShared: (restaurantId: string) => void;
  submitRating: (input: {
    restaurantId: string;
    restaurantName: string;
    rating: number;
    shared: boolean;
    visitType?: VisitType;
  }) => { earnedPoints: number; capReached: boolean; visit: Visit };
  resetDemo: () => void;
}

const DEFAULT_STATE = {
  studentRewardsVerified: false,
  modeChosen: false,
  privacy: "private" as PrivacyMode,
  incognitoMode: false,
  currentUserId: "me",
  viewAsUserId: null as string | null,
  friendIds: INITIAL_FRIENDS,
  incomingRequests: INITIAL_REQUESTS,
  sentRequests: [] as string[],
  profileOverrides: {} as Record<string, UserProfileOverride>,
  likedRestaurantIds: {
    me: SEED_LIKES.me ?? [],
    newbie: [],
  } as Record<string, string[]>,
  bookings: [] as BookingRecord[],
  deliveryOrders: [] as DeliveryOrderRecord[],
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

      setIncognitoMode: (incognitoMode) => set({ incognitoMode }),

      setCurrentUserId: (currentUserId) =>
        set({
          currentUserId,
          viewAsUserId: null,
          friendIds: currentUserId === "newbie" ? [] : INITIAL_FRIENDS,
        }),

      setViewAsUserId: (viewAsUserId) => set({ viewAsUserId }),

      setLiveBooking: (liveBooking) => set({ liveBooking }),

      updateProfile: (patch) =>
        set((s) => ({
          profileOverrides: {
            ...s.profileOverrides,
            [s.currentUserId]: {
              ...s.profileOverrides[s.currentUserId],
              ...patch,
            },
          },
        })),

      toggleLikeRestaurant: (restaurantId) => {
        const state = get();
        const userId = state.currentUserId;
        const current = state.likedRestaurantIds?.[userId] ?? [];
        const exists = current.includes(restaurantId);
        const next = exists
          ? current.filter((id) => id !== restaurantId)
          : [restaurantId, ...current];
        set({
          likedRestaurantIds: {
            ...state.likedRestaurantIds,
            [userId]: next,
          },
        });
        return !exists;
      },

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

      cancelBooking: (orderId) =>
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.orderId === orderId ? { ...b, status: "cancelled" } : b
          ),
        })),

      updateBookingStatus: (orderId, status) =>
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.orderId === orderId ? { ...b, status } : b
          ),
        })),

      recordDeliveryOrder: (order) =>
        set((s) => ({
          deliveryOrders: [order, ...s.deliveryOrders],
        })),

      fastForwardLatestBooking: () => {
        const state = get();
        const target =
          state.bookings.find((b) => b.status === "confirmed") ??
          state.bookings.find((b) => b.status !== "cancelled") ??
          null;
        if (!target) return null;

        set({
          bookings: state.bookings.map((b) =>
            b.orderId === target.orderId ? { ...b, status: "completed" } : b
          ),
        });

        return { ...target, status: "completed" };
      },

      toggleRatingShared: (restaurantId) =>
        set((s) => ({
          myRatings: s.myRatings.map((r) =>
            r.userId === s.currentUserId && r.restaurantId === restaurantId
              ? { ...r, shared: !r.shared }
              : r
          ),
        })),

      submitRating: ({ restaurantId, restaurantName, rating, shared, visitType = "dineout" }) => {
        const state = get();
        const today = new Date().toISOString().slice(0, 10);
        const weekKey = getIsoWeekKey();
        const visit: Visit = {
          id: `my-visit-${Date.now()}`,
          userId: state.currentUserId,
          restaurantId,
          rating,
          date: today,
          shared: state.incognitoMode ? false : shared,
          visitType,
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
                  reason: `Verified ${visitType === "delivery" ? "delivery" : "Dineout"} rating (${rating}★)`,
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
      name: "sifarish-demo-v4",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        studentRewardsVerified: state.studentRewardsVerified,
        modeChosen: state.modeChosen,
        privacy: state.privacy,
        incognitoMode: state.incognitoMode,
        currentUserId: state.currentUserId,
        viewAsUserId: state.viewAsUserId,
        friendIds: state.friendIds,
        incomingRequests: state.incomingRequests,
        sentRequests: state.sentRequests,
        profileOverrides: state.profileOverrides,
        likedRestaurantIds: state.likedRestaurantIds,
        bookings: state.bookings,
        deliveryOrders: state.deliveryOrders,
        myRatings: state.myRatings,
        pointsLedger: state.pointsLedger,
        liveBooking: state.liveBooking,
      }),
    }
  )
);
