import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { RESTAURANTS } from "@/lib/data";
import {
  STORY_WINDOW_DAYS,
  buildCollegeFeed,
  buildFreshBuzzingLists,
  buildFriendsFeed,
  formatRelativeDate,
  getCircleStoryEntries,
  isWithinStoryWindow,
  restaurantMatchesMood,
} from "@/lib/feed";
import type { Visit } from "@/lib/types";

describe("Circle story, mood & buzzing helpers", () => {
  it("formats relative dates cleanly for both dates and ISO timestamps", () => {
    const now = new Date("2026-12-22T12:00:00Z");
    assert.equal(formatRelativeDate("2026-12-22", now), "Today");
    assert.equal(formatRelativeDate("2026-12-21", now), "Yesterday");
    assert.equal(formatRelativeDate("2026-12-17", now), "5d ago");
    assert.match(formatRelativeDate("2026-11-10", now), /10 Nov/);
    assert.equal(formatRelativeDate("2026-12-22T11:59:45Z", now), "Just now");
    assert.equal(formatRelativeDate("2026-12-22T11:30:00Z", now), "30m ago");
    assert.equal(formatRelativeDate("2026-12-22T09:00:00Z", now), "3h ago");
  });

  it("applies the 7-day rolling story window accurately", () => {
    const now = new Date("2026-12-22T12:00:00Z");
    assert.equal(STORY_WINDOW_DAYS, 7);
    assert.equal(isWithinStoryWindow("2026-12-22", now), true);
    assert.equal(isWithinStoryWindow("2026-12-16", now), true); // 6d ago
    assert.equal(isWithinStoryWindow("2026-12-15", now), false); // 7d ago (expired)
    assert.equal(isWithinStoryWindow("2026-12-01", now), false);
    assert.equal(isWithinStoryWindow("not-a-date", now), false);
  });

  it("excludes incognito / shared:false ratings and expired visits from story entries", () => {
    const now = new Date("2026-12-22T12:00:00Z");
    const secretVisit: Visit = {
      id: "secret-1",
      userId: "me",
      restaurantId: "rest-1",
      rating: 5,
      date: "2026-12-22",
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
      now,
    });
    assert.equal(asRiya.some((e) => e.user.id === "me"), false);

    const oldVisit: Visit = {
      id: "old-1",
      userId: "me",
      restaurantId: "rest-2",
      rating: 5,
      date: "2026-12-01",
      shared: true,
      visitType: "dineout",
    };
    const asRiyaOld = getCircleStoryEntries({
      viewerId: "riya",
      currentUserId: "me",
      currentUserPrivacy: "public",
      myRatings: [oldVisit],
      acceptedFriendIds: ["riya"],
      visitType: "dineout",
      now,
    });
    assert.equal(asRiyaOld.some((e) => e.user.id === "me"), false);
  });

  it("orders story entries newest-first with deduplicated recent visits per friend", () => {
    const now = new Date("2026-12-22T12:00:00Z");
    const entries = getCircleStoryEntries({
      viewerId: "me",
      currentUserId: "me",
      currentUserPrivacy: "private",
      myRatings: [],
      acceptedFriendIds: ["riya", "arjun", "dev", "meera"],
      visitType: "dineout",
      now,
    });
    assert.ok(entries.length > 0);
    for (let i = 1; i < entries.length; i++) {
      assert.ok(entries[i - 1].latestDate >= entries[i].latestDate);
    }
    for (const entry of entries) {
      const uniqueRestIds = new Set(entry.visits.map((v) => v.restaurant.id));
      assert.equal(uniqueRestIds.size, entry.visits.length);
      for (const v of entry.visits) {
        assert.equal(isWithinStoryWindow(v.date, now), true);
      }
    }
  });

  it("matches student mood tiles reliably against restaurant catalog", () => {
    const budgetMatches = RESTAURANTS.filter((r) => restaurantMatchesMood(r, "budget"));
    const cafeMatches = RESTAURANTS.filter((r) => restaurantMatchesMood(r, "cafes"));
    assert.ok(budgetMatches.length > 0);
    assert.ok(cafeMatches.length > 0);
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
