import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { generateFixtureSlots } from "@/data/fixtureSlots";
import { getSwiggyRestaurant } from "@/data/swiggy/catalog";
import {
  COLLEGE_AGGREGATES,
  RESTAURANTS,
  SEED_LIKES,
  SEED_VISITS,
  USERS,
} from "@/lib/data";

describe("seed data integrity & offer separation", () => {
  it("has unique restaurant IDs and valid ratings/metadata", () => {
    const ids = new Set<string>();
    for (const r of RESTAURANTS) {
      assert.equal(ids.has(r.id), false, `Duplicate restaurant ID: ${r.id}`);
      ids.add(r.id);
      assert.ok(r.avgRating >= 1 && r.avgRating <= 5);
      assert.ok(r.cuisine.length > 0);
      assert.ok(r.deals.length > 0);
      assert.match(r.imageUrl, /^https:\/\//);
    }
  });

  it("ensures all seeded likes reference valid restaurants", () => {
    const validIds = new Set(RESTAURANTS.map((r) => r.id));
    for (const [userId, likedIds] of Object.entries(SEED_LIKES)) {
      for (const rid of likedIds) {
        assert.ok(
          validIds.has(rid),
          `Invalid liked restaurant ${rid} for user ${userId}`
        );
      }
    }
  });

  it("ensures all seeded visits reference valid users and restaurants", () => {
    const userIds = new Set(USERS.map((u) => u.id));
    const restIds = new Set(RESTAURANTS.map((r) => r.id));
    for (const v of SEED_VISITS) {
      assert.ok(userIds.has(v.userId), `Unknown user ${v.userId}`);
      assert.ok(restIds.has(v.restaurantId), `Unknown restaurant ${v.restaurantId}`);
      assert.ok(v.rating >= 1 && v.rating <= 5);
      assert.ok(v.visitType === "dineout" || v.visitType === "delivery");
    }
  });

  it("ensures college aggregates match restaurants and have non-negative counts", () => {
    const restIds = new Set(RESTAURANTS.map((r) => r.id));
    for (const agg of COLLEGE_AGGREGATES) {
      assert.ok(restIds.has(agg.restaurantId), `Unknown agg restaurant ${agg.restaurantId}`);
      assert.ok((agg.dineoutCount ?? 0) >= 0);
      assert.ok((agg.deliveryCount ?? 0) >= 0);
    }
  });

  it("keeps Order Online menu coupons strictly delivery-only", () => {
    for (const r of RESTAURANTS.filter((x) => x.supportsDelivery)) {
      const menuRest = getSwiggyRestaurant(r.id);
      const offers = menuRest.carouselOffers ?? [];
      assert.ok(offers.length >= 2, `Missing delivery offers for ${r.id}`);
      for (const offer of offers) {
        const combined = `${offer.title} ${offer.subtitle} ${offer.code}`.toLowerCase();
        assert.equal(
          combined.includes("prebook"),
          false,
          `Dineout prebook leaked into delivery offer for ${r.id}: ${combined}`
        );
        assert.equal(
          combined.includes("dineout"),
          false,
          `Dineout term leaked into delivery offer for ${r.id}: ${combined}`
        );
      }
    }
  });

  it("generates 7 days of fixture slots starting at requested dateStr", () => {
    const payload = generateFixtureSlots(RESTAURANTS[0], "2026-12-22");
    const dates = new Set(payload.slots.map((s) => s.dateStr));
    assert.equal(dates.size, 7);
    assert.ok(dates.has("2026-12-22"));
  });
});
