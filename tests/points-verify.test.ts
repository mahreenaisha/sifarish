import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  POINTS_PER_RATING,
  REDEEM_BLOCK_POINTS,
  canRedeemPoints,
  countEarnedRatingsInWeek,
  getIsoWeekKey,
  getPointsBalance,
} from "@/lib/points";
import {
  canRate,
  getLatestBookingForRestaurant,
  getRateVisitType,
} from "@/lib/verify";
import type { BookingRecord, PointsEntry } from "@/lib/types";

function makeBooking(overrides: Partial<BookingRecord> = {}): BookingRecord {
  return {
    orderId: "SIM-1001",
    restaurantId: "rest-1",
    restaurantName: "Darling Bakery",
    reservationDate: "2026-12-22",
    displayTime: "8:00 PM",
    reservationTime: "1797950400",
    guestCount: 2,
    dealTitle: "Free booking",
    status: "confirmed",
    simulated: true,
    pointsRedeemed: 0,
    discountRupees: 0,
    createdAt: "2026-12-21T10:00:00.000Z",
    ...overrides,
  };
}

describe("points ledger helpers", () => {
  it("computes consistent ISO week keys", () => {
    assert.match(getIsoWeekKey(new Date("2026-12-21T12:00:00Z")), /^\d{4}-W\d{2}$/);
    assert.equal(
      getIsoWeekKey(new Date("2026-01-01T12:00:00Z")),
      "2026-W01"
    );
  });

  it("calculates balance and clamps negative totals to 0", () => {
    const ledger: PointsEntry[] = [
      {
        id: "1",
        restaurantId: "rest-1",
        restaurantName: "A",
        delta: 40,
        reason: "earn",
        createdAt: "2026-12-21T00:00:00Z",
        weekKey: "2026-W52",
      },
      {
        id: "2",
        restaurantId: "rest-2",
        restaurantName: "B",
        delta: -10,
        reason: "redeem",
        createdAt: "2026-12-21T00:00:00Z",
        weekKey: "2026-W52",
      },
    ];
    assert.equal(getPointsBalance(ledger), 30);
    assert.equal(getPointsBalance([{ ...ledger[1], delta: -200 }]), 0);
  });

  it("counts only positive earned ratings in the specified week", () => {
    const ledger: PointsEntry[] = [
      { id: "1", restaurantId: "r1", restaurantName: "A", delta: POINTS_PER_RATING, reason: "", createdAt: "", weekKey: "2026-W51" },
      { id: "2", restaurantId: "r2", restaurantName: "B", delta: POINTS_PER_RATING, reason: "", createdAt: "", weekKey: "2026-W51" },
      { id: "3", restaurantId: "r3", restaurantName: "C", delta: -100, reason: "", createdAt: "", weekKey: "2026-W51" },
      { id: "4", restaurantId: "r4", restaurantName: "D", delta: POINTS_PER_RATING, reason: "", createdAt: "", weekKey: "2026-W50" },
    ];
    assert.equal(countEarnedRatingsInWeek(ledger, "2026-W51"), 2);
    assert.equal(countEarnedRatingsInWeek(ledger, "2026-W50"), 1);
  });

  it("checks redemption eligibility threshold", () => {
    assert.equal(canRedeemPoints(REDEEM_BLOCK_POINTS - 1), false);
    assert.equal(canRedeemPoints(REDEEM_BLOCK_POINTS), true);
    assert.equal(canRedeemPoints(REDEEM_BLOCK_POINTS + 20), true);
  });
});

describe("visit verification helpers", () => {
  it("blocks rating with no bookings or orders", () => {
    assert.equal(canRate("rest-1", [], []), false);
  });

  it("allows rating for confirmed or completed bookings, rejects cancelled", () => {
    assert.equal(canRate("rest-1", [makeBooking({ status: "confirmed" })]), true);
    assert.equal(canRate("rest-1", [makeBooking({ status: "completed" })]), true);
    assert.equal(canRate("rest-1", [makeBooking({ status: "cancelled" })]), false);
  });

  it("allows rating for verified delivery orders and resolves visit type", () => {
    assert.equal(canRate("rest-5", [], [{ restaurantId: "rest-5" }]), true);
    assert.equal(getRateVisitType("rest-5", [], [{ restaurantId: "rest-5" }]), "delivery");
    assert.equal(
      getRateVisitType("rest-5", [makeBooking({ restaurantId: "rest-5" })], [
        { restaurantId: "rest-5" },
      ]),
      "dineout"
    );
  });

  it("getLatestBookingForRestaurant skips cancelled bookings", () => {
    const cancelled = makeBooking({ orderId: "SIM-1", status: "cancelled" });
    const confirmed = makeBooking({ orderId: "SIM-2", status: "confirmed" });
    assert.equal(
      getLatestBookingForRestaurant("rest-1", [cancelled, confirmed])?.orderId,
      "SIM-2"
    );
  });
});
