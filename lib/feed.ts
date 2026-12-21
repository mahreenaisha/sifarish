import {
  COLLEGE_AGGREGATES,
  FRIENDSHIPS,
  RESTAURANTS,
  SEED_VISITS,
  getRestaurantById,
  getUserById,
} from "./data";
import type {
  PrivacyMode,
  Restaurant,
  User,
  UserProfileOverride,
  Visit,
  VisitType,
} from "./types";

export interface FriendRatingBadge {
  user: User;
  rating: number;
  date: string;
  visitType?: VisitType;
}

export interface FriendsFeedItem {
  restaurant: Restaurant;
  friendRatings: FriendRatingBadge[];
  latestDate: string;
  avgFriendRating: number;
  studentsThisMonth?: number;
}

export interface CollegeFeedItem {
  restaurant: Restaurant;
  studentsThisMonth: number;
  publicRatings: FriendRatingBadge[];
}

export interface FeedContext {
  viewerId: string;
  currentUserId: string;
  currentUserPrivacy: PrivacyMode;
  myRatings: Visit[];
  acceptedFriendIds?: string[];
  profileOverrides?: Record<string, UserProfileOverride>;
  visitType?: VisitType; // filter by "dineout" or "delivery" so feeds & friends differ cleanly
}

export function getFriendsOf(userId: string, overrideFriendIds?: string[]): Set<string> {
  if (overrideFriendIds && userId === "me") {
    return new Set(overrideFriendIds);
  }
  const friends = new Set<string>();
  for (const [a, b] of FRIENDSHIPS) {
    if (a === userId) friends.add(b);
    if (b === userId) friends.add(a);
  }
  return friends;
}

/**
 * Instagram-style visibility:
 * - Per-visit `shared: false` is never visible to anyone else.
 * - `public` accounts are visible to all verified VIT Vellore students.
 * - `private` accounts are visible only to accepted friends.
 */
export function isVisibleToViewer(
  visit: Visit,
  owner: User,
  viewerId: string,
  viewerFriends: Set<string>
): boolean {
  if (owner.id === viewerId) return true;
  if (!visit.shared) return false;
  if (owner.privacy === "public") return true;
  return viewerFriends.has(owner.id);
}

function getEffectiveOwner(
  userId: string,
  ctx: Pick<FeedContext, "currentUserId" | "currentUserPrivacy" | "profileOverrides">
): User | undefined {
  const base = getUserById(userId);
  if (!base) return undefined;
  const override = ctx.profileOverrides?.[userId];
  const merged: User = override
    ? {
        ...base,
        name: override.name?.trim() || base.name,
        handle: override.handle?.trim() || base.handle,
        bio: override.bio !== undefined ? override.bio : base.bio,
        branch: override.branch?.trim() || base.branch,
        avatarUrl: override.avatarUrl ?? base.avatarUrl,
      }
    : base;
  if (userId === ctx.currentUserId) {
    return {
      ...merged,
      privacy: ctx.currentUserPrivacy,
    };
  }
  return merged;
}

export function resolveUserProfile(
  base: User | undefined,
  override?: UserProfileOverride
): User | undefined {
  if (!base) return undefined;
  if (!override) return base;
  const name = override.name?.trim() || base.name;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  return {
    ...base,
    name,
    initials: initials || base.initials,
    handle: override.handle?.trim() || base.handle,
    bio: override.bio !== undefined ? override.bio : base.bio,
    branch: override.branch?.trim() || base.branch,
    avatarUrl: override.avatarUrl ?? base.avatarUrl,
  };
}

function getAggregateCount(restaurantId: string, visitType?: VisitType): number | undefined {
  const agg = COLLEGE_AGGREGATES.find((c) => c.restaurantId === restaurantId);
  if (!agg) return undefined;
  if (visitType === "dineout") return agg.dineoutCount ?? agg.studentsThisMonth;
  if (visitType === "delivery") return agg.deliveryCount ?? agg.studentsThisMonth;
  return agg.studentsThisMonth;
}

function getEffectiveFriendIds(ctx: FeedContext): Set<string> {
  const friendIds = getFriendsOf(ctx.viewerId, ctx.acceptedFriendIds);
  // When viewing as another user, respect whether the current user still accepts them as a friend
  if (ctx.viewerId !== ctx.currentUserId && ctx.acceptedFriendIds) {
    if (ctx.acceptedFriendIds.includes(ctx.viewerId)) {
      friendIds.add(ctx.currentUserId);
    } else {
      friendIds.delete(ctx.currentUserId);
    }
  }
  return friendIds;
}

export function buildFriendsFeed(ctx: FeedContext): FriendsFeedItem[] {
  const friendIds = getEffectiveFriendIds(ctx);

  const allVisits = [...ctx.myRatings, ...SEED_VISITS];
  const byRestaurant = new Map<string, FriendRatingBadge[]>();

  for (const visit of allVisits) {
    if (!friendIds.has(visit.userId)) continue;
    if (ctx.visitType && (visit.visitType ?? "dineout") !== ctx.visitType) continue;
    const owner = getEffectiveOwner(visit.userId, ctx);
    if (!owner || !isVisibleToViewer(visit, owner, ctx.viewerId, friendIds)) continue;

    const list = byRestaurant.get(visit.restaurantId) ?? [];
    const existingIdx = list.findIndex((item) => item.user.id === owner.id);
    if (existingIdx >= 0) {
      if (visit.date > list[existingIdx].date) {
        list[existingIdx] = {
          user: owner,
          rating: visit.rating,
          date: visit.date,
          visitType: visit.visitType,
        };
      }
    } else {
      list.push({
        user: owner,
        rating: visit.rating,
        date: visit.date,
        visitType: visit.visitType,
      });
    }
    byRestaurant.set(visit.restaurantId, list);
  }

  const items: FriendsFeedItem[] = [];
  for (const [restaurantId, friendRatings] of byRestaurant.entries()) {
    const restaurant = getRestaurantById(restaurantId);
    if (!restaurant) continue;
    friendRatings.sort((a, b) => b.date.localeCompare(a.date));
    const latestDate = friendRatings[0]?.date ?? "";
    const avgFriendRating =
      friendRatings.reduce((sum, item) => sum + item.rating, 0) / friendRatings.length;

    items.push({
      restaurant,
      friendRatings,
      latestDate,
      avgFriendRating: Math.round(avgFriendRating * 10) / 10,
      studentsThisMonth: getAggregateCount(restaurantId, ctx.visitType),
    });
  }

  return items.sort((a, b) => {
    const dateCmp = b.latestDate.localeCompare(a.latestDate);
    if (dateCmp !== 0) return dateCmp;
    return b.avgFriendRating - a.avgFriendRating;
  });
}

export function buildCollegeFeed(ctx?: FeedContext): CollegeFeedItem[] {
  const allVisits = ctx ? [...ctx.myRatings, ...SEED_VISITS] : SEED_VISITS;
  const mode = ctx?.visitType;

  return COLLEGE_AGGREGATES.map((agg) => {
    const restaurant = RESTAURANTS.find((r) => r.id === agg.restaurantId);
    if (!restaurant) return null;
    if (mode === "delivery" && !restaurant.supportsDelivery) return null;

    const modeCount =
      mode === "dineout"
        ? agg.dineoutCount ?? agg.studentsThisMonth
        : mode === "delivery"
          ? agg.deliveryCount ?? agg.studentsThisMonth
          : agg.studentsThisMonth;
    if (mode && modeCount === 0) return null;

    const publicRatings: FriendRatingBadge[] = [];
    for (const visit of allVisits) {
      if (visit.restaurantId !== agg.restaurantId || !visit.shared) continue;
      if (mode && (visit.visitType ?? "dineout") !== mode) continue;
      const owner = ctx
        ? getEffectiveOwner(visit.userId, ctx)
        : getUserById(visit.userId);
      if (!owner || owner.privacy !== "public") continue;
      if (!publicRatings.some((p) => p.user.id === owner.id)) {
        publicRatings.push({
          user: owner,
          rating: visit.rating,
          date: visit.date,
          visitType: visit.visitType,
        });
      }
    }

    return {
      restaurant,
      studentsThisMonth: modeCount,
      publicRatings,
    };
  })
    .filter((item): item is CollegeFeedItem => Boolean(item))
    .sort((a, b) => b.studentsThisMonth - a.studentsThisMonth);
}

export function getFriendsVisitedForRestaurant(
  restaurantId: string,
  ctx: FeedContext
): FriendRatingBadge[] {
  const friendIds = getEffectiveFriendIds(ctx);

  const allVisits = [...ctx.myRatings, ...SEED_VISITS];
  const result: FriendRatingBadge[] = [];

  for (const visit of allVisits) {
    if (visit.restaurantId !== restaurantId) continue;
    if (ctx.visitType && (visit.visitType ?? "dineout") !== ctx.visitType) continue;
    const owner = getEffectiveOwner(visit.userId, ctx);
    if (!owner || owner.id === ctx.viewerId) continue;
    if (!isVisibleToViewer(visit, owner, ctx.viewerId, friendIds)) continue;

    // Prioritize friends + public VIT profiles cleanly
    if (!result.some((r) => r.user.id === owner.id)) {
      result.push({
        user: owner,
        rating: visit.rating,
        date: visit.date,
        visitType: visit.visitType,
      });
    }
  }

  return result.sort((a, b) => b.date.localeCompare(a.date));
}
