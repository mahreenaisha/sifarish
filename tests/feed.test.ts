import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCollegeFeed,
  buildFriendsFeed,
  getFriendsOf,
  getFriendsVisitedForRestaurant,
  isVisibleToViewer,
  resolveUserProfile,
} from "@/lib/feed";
import type { User, Visit } from "@/lib/types";

const basePrivateUser: User = {
  id: "u-priv",
  name: "Private Student",
  handle: "@priv.vit",
  initials: "PS",
  avatarColor: "#6e2170",
  privacy: "private",
  college: "VIT Vellore",
};

const basePublicUser: User = {
  id: "u-pub",
  name: "Public Student",
  handle: "@pub.vit",
  initials: "PU",
  avatarColor: "#1ba672",
  privacy: "public",
  college: "VIT Vellore",
};

const sharedVisit: Visit = {
  id: "v1",
  userId: "u-priv",
  restaurantId: "rest-1",
  rating: 5,
  date: "2026-12-20",
  shared: true,
  visitType: "dineout",
};

describe("isVisibleToViewer privacy matrix", () => {
  it("always lets owners see their own ratings (even hidden)", () => {
    assert.equal(
      isVisibleToViewer(
        { ...sharedVisit, shared: false },
        basePrivateUser,
        basePrivateUser.id,
        new Set()
      ),
      true
    );
  });

  it("hides shared:false visits from everyone else including friends", () => {
    assert.equal(
      isVisibleToViewer(
        { ...sharedVisit, shared: false },
        basePublicUser,
        "viewer-1",
        new Set([basePublicUser.id])
      ),
      false
    );
  });

  it("shows private user shared visits only to accepted friends", () => {
    assert.equal(
      isVisibleToViewer(sharedVisit, basePrivateUser, "stranger", new Set()),
      false
    );
    assert.equal(
      isVisibleToViewer(
        sharedVisit,
        basePrivateUser,
        "friend",
        new Set([basePrivateUser.id])
      ),
      true
    );
  });

  it("shows public user shared visits to any verified campus viewer", () => {
    assert.equal(
      isVisibleToViewer(
        { ...sharedVisit, userId: basePublicUser.id },
        basePublicUser,
        "stranger",
        new Set()
      ),
      true
    );
  });
});

describe("getFriendsOf & feed separation", () => {
  it("uses overrideFriendIds for current user 'me'", () => {
    const friends = getFriendsOf("me", ["riya"]);
    assert.deepEqual(Array.from(friends), ["riya"]);
  });

  it("strictly separates dineout and delivery friend feeds", () => {
    const ctxBase = {
      viewerId: "me",
      currentUserId: "me",
      currentUserPrivacy: "private" as const,
      myRatings: [],
      acceptedFriendIds: ["riya", "arjun", "dev", "meera", "zain", "tara"],
    };
    const dineout = buildFriendsFeed({ ...ctxBase, visitType: "dineout" });
    const delivery = buildFriendsFeed({ ...ctxBase, visitType: "delivery" });

    assert.ok(dineout.length > 0);
    assert.ok(delivery.length > 0);
    for (const item of dineout) {
      for (const b of item.friendRatings) {
        assert.equal(b.visitType ?? "dineout", "dineout");
      }
    }
    for (const item of delivery) {
      for (const b of item.friendRatings) {
        assert.equal(b.visitType, "delivery");
      }
    }
  });

  it("hides Aanya's private ratings when Riya is removed from friends", () => {
    const hiddenVisit: Visit = {
      id: "my-priv-1",
      userId: "me",
      restaurantId: "rest-1",
      rating: 4,
      date: "2026-12-21",
      shared: true,
      visitType: "dineout",
    };

    const visibleAsFriend = getFriendsVisitedForRestaurant("rest-1", {
      viewerId: "riya",
      currentUserId: "me",
      currentUserPrivacy: "private",
      myRatings: [hiddenVisit],
      acceptedFriendIds: ["riya"],
      visitType: "dineout",
    });
    assert.ok(visibleAsFriend.some((r) => r.user.id === "me"));

    const hiddenAfterRemove = getFriendsVisitedForRestaurant("rest-1", {
      viewerId: "riya",
      currentUserId: "me",
      currentUserPrivacy: "private",
      myRatings: [hiddenVisit],
      acceptedFriendIds: [],
      visitType: "dineout",
    });
    assert.equal(hiddenAfterRemove.some((r) => r.user.id === "me"), false);
  });

  it("never leaks shared:false (incognito) ratings to friends", () => {
    const incognitoVisit: Visit = {
      id: "incog-1",
      userId: "me",
      restaurantId: "rest-2",
      rating: 5,
      date: "2026-12-21",
      shared: false,
      visitType: "dineout",
    };
    const asRiya = getFriendsVisitedForRestaurant("rest-2", {
      viewerId: "riya",
      currentUserId: "me",
      currentUserPrivacy: "public",
      myRatings: [incognitoVisit],
      acceptedFriendIds: ["riya"],
      visitType: "dineout",
    });
    assert.equal(asRiya.some((r) => r.user.id === "me"), false);
  });

  it("filters college delivery feed to delivery-supported restaurants sorted by count", () => {
    const feed = buildCollegeFeed({
      viewerId: "me",
      currentUserId: "me",
      currentUserPrivacy: "private",
      myRatings: [],
      visitType: "delivery",
    });
    assert.ok(feed.length > 0);
    for (let i = 0; i < feed.length; i++) {
      assert.equal(feed[i].restaurant.supportsDelivery, true);
      if (i > 0) {
        assert.ok(feed[i - 1].studentsThisMonth >= feed[i].studentsThisMonth);
      }
    }
  });

  it("merges user profile overrides and recalculates initials", () => {
    const updated = resolveUserProfile(basePrivateUser, {
      name: "Meera Nair",
      handle: "@meera.n",
      bio: "Biryani lover",
      branch: "ECE '27",
    });
    assert.equal(updated?.name, "Meera Nair");
    assert.equal(updated?.initials, "MN");
    assert.equal(updated?.handle, "@meera.n");
    assert.equal(updated?.bio, "Biryani lover");
    assert.equal(updated?.branch, "ECE '27");
  });
});
