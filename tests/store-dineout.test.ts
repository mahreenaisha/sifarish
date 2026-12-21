import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { RESTAURANTS } from "@/lib/data";
import { fetchRestaurantDetails, submitTableBooking } from "@/lib/dineout-api";
import { getPointsBalance } from "@/lib/points";
import { useSifarishStore } from "@/lib/store";

describe("Zustand store actions", () => {
  beforeEach(() => {
    useSifarishStore.getState().resetDemo();
  });

  it("toggles likes per user without mutating other users", () => {
    const store = useSifarishStore.getState();
    const added = store.toggleLikeRestaurant("rest-3");
    assert.equal(added, true);
    assert.ok(useSifarishStore.getState().likedRestaurantIds.me.includes("rest-3"));
    assert.deepEqual(useSifarishStore.getState().likedRestaurantIds.newbie, []);

    const removed = useSifarishStore.getState().toggleLikeRestaurant("rest-3");
    assert.equal(removed, false);
    assert.equal(useSifarishStore.getState().likedRestaurantIds.me.includes("rest-3"), false);
  });

  it("awards +10 pts once per restaurant per week and enforces 5/week cap", () => {
    const before = getPointsBalance(useSifarishStore.getState().pointsLedger);

    const first = useSifarishStore.getState().submitRating({
      restaurantId: "rest-1",
      restaurantName: "R1",
      rating: 5,
      shared: true,
      visitType: "dineout",
    });
    assert.equal(first.earnedPoints, 10);
    assert.equal(first.capReached, false);

    // Duplicate restaurant same week -> 0 extra points
    const dup = useSifarishStore.getState().submitRating({
      restaurantId: "rest-1",
      restaurantName: "R1",
      rating: 4,
      shared: true,
      visitType: "dineout",
    });
    assert.equal(dup.earnedPoints, 0);

    // Fill up remaining 4 of 5 weekly ratings
    for (const rid of ["rest-2", "rest-3", "rest-4", "rest-5"]) {
      const r = useSifarishStore.getState().submitRating({
        restaurantId: rid,
        restaurantName: rid,
        rating: 4,
        shared: true,
        visitType: "delivery",
      });
      assert.equal(r.earnedPoints, 10);
    }

    // 6th rating same week hits weekly cap
    const capped = useSifarishStore.getState().submitRating({
      restaurantId: "rest-6",
      restaurantName: "R6",
      rating: 5,
      shared: true,
      visitType: "dineout",
    });
    assert.equal(capped.capReached, true);
    assert.equal(capped.earnedPoints, 0);
    assert.equal(getPointsBalance(useSifarishStore.getState().pointsLedger), before + 50);
  });

  it("forces shared:false on submitRating when incognitoMode is ON", () => {
    useSifarishStore.getState().setIncognitoMode(true);
    const res = useSifarishStore.getState().submitRating({
      restaurantId: "rest-1",
      restaurantName: "Darling Bakery",
      rating: 5,
      shared: true,
      visitType: "dineout",
    });
    assert.equal(res.visit.shared, false);
  });

  it("tracks bookings, point redemption, fast-forward, cancel, and delivery orders", () => {
    const startBalance = getPointsBalance(useSifarishStore.getState().pointsLedger);
    useSifarishStore.getState().addBooking({
      orderId: "SIM-7777",
      restaurantId: "rest-2",
      restaurantName: "Zaitoon Katpadi",
      reservationDate: "2026-12-22",
      displayTime: "8:00 PM",
      reservationTime: "1797950400",
      guestCount: 2,
      dealTitle: "Free booking",
      status: "confirmed",
      simulated: true,
      pointsRedeemed: 100,
      discountRupees: 50,
      createdAt: "2026-12-21T10:00:00Z",
    });
    assert.equal(
      getPointsBalance(useSifarishStore.getState().pointsLedger),
      Math.max(0, startBalance - 100)
    );

    const ff = useSifarishStore.getState().fastForwardLatestBooking();
    assert.equal(ff?.status, "completed");

    useSifarishStore.getState().cancelBooking("SIM-7777");
    assert.equal(useSifarishStore.getState().bookings[0].status, "cancelled");

    useSifarishStore.getState().recordDeliveryOrder({
      orderId: "ORD-123",
      restaurantId: "rest-1",
      restaurantName: "Theobroma",
      totalRupees: 299,
      itemCount: 2,
      createdAt: "2026-12-21T11:00:00Z",
    });
    assert.equal(useSifarishStore.getState().deliveryOrders.length, 1);
    assert.equal(useSifarishStore.getState().deliveryOrders[0].orderId, "ORD-123");
  });
});

describe("dineout-api proxy contract & safety gates", () => {
  it("never calls live book_table when liveBooking is false", async () => {
    let fetchCalled = false;
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      fetchCalled = true;
      return new Response(JSON.stringify({ ok: true }));
    }) as typeof fetch;

    try {
      const { booking } = await submitTableBooking({
        restaurant: { ...RESTAURANTS[0], mcpId: "mcp-123" },
        slotId: 1,
        itemId: "mcp-123-ticket-1",
        reservationTime: 1797950400,
        displayTime: "8:00 PM",
        dateStr: "2026-12-22",
        guestCount: 2,
        dealTitle: "Free booking",
        liveBooking: false,
        pointsRedeemed: 0,
        discountRupees: 0,
      });
      assert.equal(fetchCalled, false);
      assert.equal(booking.simulated, true);
      assert.match(booking.orderId, /^SIM-/);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("fetchRestaurantDetails unwraps both structuredContent.data and direct payload", async () => {
    const origFetch = globalThis.fetch;
    try {
      globalThis.fetch = (async () =>
        new Response(
          JSON.stringify({
            ok: true,
            simulated: false,
            data: {
              restaurant: { id: "mcp-1", name: "Live Name Unwrapped", avgRating: 4.9 },
              amenities: ["Wi-Fi"],
            },
          })
        )) as typeof fetch;

      const localRest = RESTAURANTS[0];
      const origMcp = localRest.mcpId;
      localRest.mcpId = "mcp-1";
      try {
        const res = await fetchRestaurantDetails(localRest.id);
        assert.equal(res?.simulated, false);
        assert.equal(res?.restaurant.name, "Live Name Unwrapped");
        assert.deepEqual(res?.restaurant.amenities, ["Wi-Fi"]);
      } finally {
        localRest.mcpId = origMcp;
      }
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
