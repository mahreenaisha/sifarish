import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { RESTAURANTS } from "@/lib/data";
import {
  buildCollegeFeed,
  buildFreshBuzzingLists,
  buildFriendsFeed,
  formatRelativeDate,
  getCircleStoryEntries,
  restaurantMatchesMood,
  scoreGroupMatch,
} from "@/lib/feed";
import type { Visit } from "@/lib/types";

describe("Circle story, mood, squad & buzzing helpers", () => {
  it("formats relative dates cleanly", () => {
    const now = new Date("2026-12-21T12:00:00Z");
    assert.equal(formatRelativeDate("2026-12-21", now), "Today");
    assert.equal(formatRelativeDate("2026-12-20", now), "Yesterday");
    assert.equal(formatRelativeDate("2026-12-16", now), "5d ago");
    assert.match(formatRelativeDate("2026-11-10", now), /10 Nov/);
  });

  it("excludes incognito / shared:false ratings from story entries", () => {
    const secretVisit: Visit = {
      id: "secret-1",
      userId: "me",
      restaurantId: "rest-1",
      rating: 5,
      date: "2026-12-21",
      shared: false,
      visitType: "dineout",
    };
    const asRiya = getCircleStoryEntries({
      viewerId: "riya",
      currentUserId: "me",
      currentUserPrivacy: "public",
      myRatings: [secretVisit],
      acceptedFriendIds: ["riya"],
      visitType: "dineout",
    });
    assert.equal(asRiya.some((e) => e.user.id === "me"), false);
  });

  it("orders story entries newest-first with deduplicated visits per friend", () => {
    const entries = getCircleStoryEntries({
      viewerId: "me",
      currentUserId: "me",
      currentUserPrivacy: "private",
      myRatings: [],
      acceptedFriendIds: ["riya", "arjun", "dev", "meera"],
      visitType: "dineout",
    });
    assert.ok(entries.length > 0);
    for (let i = 1; i < entries.length; i++) {
      assert.ok(entries[i - 1].latestDate >= entries[i].latestDate);
    }
    for (const entry of entries) {
      const uniqueRestIds = new Set(entry.visits.map((v) => v.restaurant.id));
      assert.equal(uniqueRestIds.size, entry.visits.length);
    }
  });

  it("matches student mood tiles reliably against restaurant catalog", () => {
    const budgetMatches = RESTAURANTS.filter((r) => restaurantMatchesMood(r, "budget"));
    const cafeMatches = RESTAURANTS.filter((r) => restaurantMatchesMood(r, "cafes"));
    assert.ok(budgetMatches.length > 0);
    assert.ok(cafeMatches.length > 0);
  });

  it("scores squad group match across loved, mixed, and try_together states", () => {
    const baseCtx = {
      viewerId: "me",
      currentUserId: "me",
      currentUserPrivacy: "private" as const,
      myRatings: [] as Visit[],
      acceptedFriendIds: ["riya", "dev", "arjun"],
      visitType: "dineout" as const,
    };

    const friendsFeed = buildFriendsFeed(baseCtx);
    const lovedSpot = friendsFeed.find((item) => item.friendRatings.length >= 2);
    assert.ok(lovedSpot);

    const squadIds = lovedSpot.friendRatings.slice(0, 2).map((r) => r.user.id);
    const match = scoreGroupMatch(lovedSpot.restaurant.id, squadIds, baseCtx, {});
    assert.ok(match !== null);
    assert.ok(match.score > 0);
    assert.equal(match.members.length, 2);

    const freshSpot = scoreGroupMatch("non-existent-rest", ["riya", "dev"], baseCtx, {});
    assert.equal(freshSpot?.kind, "try_together");
  });

  it("builds Fresh & Buzzing grouped list cards capped at 4 rows each", () => {
    const ctx = {
      viewerId: "me",
      currentUserId: "me",
      currentUserPrivacy: "private" as const,
      myRatings: [] as Visit[],
      acceptedFriendIds: ["riya", "arjun", "dev", "meera", "zain", "tara"],
      visitType: "dineout" as const,
    };
    const groups = buildFreshBuzzingLists(
      buildFriendsFeed(ctx),
      buildCollegeFeed(ctx),
      (p) => p
    );
    assert.equal(groups.length, 3);
    for (const g of groups) {
      assert.ok(g.rows.length > 0 && g.rows.length <= 4);
    }
  });
});
