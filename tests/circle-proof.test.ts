import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { RESTAURANTS } from "@/lib/data";
import {
  buildCollegeFeed,
  buildFreshBuzzingLists,
  buildFriendsFeed,
  computeCircleVerdict,
  formatRelativeDate,
  getCircleStoryEntries,
  restaurantMatchesMood,
  scoreGroupMatch,
} from "@/lib/feed";
import type { FriendRatingBadge } from "@/lib/feed";
import type { User, Visit } from "@/lib/types";

const riya: User = {
  id: "riya",
  name: "Riya Sharma",
  handle: "@riya",
  initials: "RS",
  avatarColor: "#6e2170",
  privacy: "private",
  college: "VIT Vellore",
};

const dev: User = {
  id: "dev",
  name: "Dev Patel",
  handle: "@dev",
  initials: "DP",
  avatarColor: "#1ba672",
  privacy: "public",
  college: "VIT Vellore",
};

describe("Circle Proof helpers", () => {
  it("formats relative dates cleanly", () => {
    const now = new Date("2026-12-21T12:00:00Z");
    assert.equal(formatRelativeDate("2026-12-21", now), "Today");
    assert.equal(formatRelativeDate("2026-12-20", now), "Yesterday");
    assert.equal(formatRelativeDate("2026-12-16", now), "5d ago");
    assert.match(formatRelativeDate("2026-11-10", now), /10 Nov/);
  });

  it("computes Circle Verdict avg, delta vs campus, and return count", () => {
    const empty = computeCircleVerdict([], 4.2);
    assert.equal(empty.count, 0);
    assert.equal(empty.avg, null);

    const ratings: FriendRatingBadge[] = [
      { user: riya, rating: 5, date: "2026-12-20", visitType: "dineout" },
      { user: dev, rating: 4, date: "2026-12-19", visitType: "dineout" },
    ];
    const verdict = computeCircleVerdict(ratings, 4.1);
    assert.equal(verdict.count, 2);
    assert.equal(verdict.avg, 4.5);
    assert.equal(verdict.wouldReturnCount, 2);
    assert.equal(verdict.deltaVsCampus, 0.4);
    assert.match(verdict.verdictLabel, /2\/2 friends would return/i);
  });

  it("excludes incognito / shared:false ratings from Circle Story entries", () => {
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
