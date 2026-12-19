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

function getAggregateCount(restaurantId: string): number | undefined {
  return COLLEGE_AGGREGATES.find((c) => c.restaurantId === restaurantId)
    ?.studentsThisMonth;
}

export function buildFriendsFeed(ctx: FeedContext): FriendsFeedItem[] {
  const friendIds = getFriendsOf(ctx.viewerId, ctx.acceptedFriendIds);
  // If viewing as Riya, respect whether Aanya still has Riya in her accepted friends list
  if (
    ctx.viewerId !== ctx.currentUserId &&
    ctx.acceptedFriendIds &&
    ctx.acceptedFriendIds.includes(ctx.viewerId)
  ) {
    friendIds.add(ctx.currentUserId);
  }

  const allVisits = [...ctx.myRatings, ...SEED_VISITS];
  const byRestaurant = new Map<string, FriendRatingBadge[]>();

  for (const visit of allVisits) {
    if (!friendIds.has(visit.userId)) continue;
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
      studentsThisMonth: getAggregateCount(restaurantId),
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

  return COLLEGE_AGGREGATES.map((agg) => {
    const restaurant = RESTAURANTS.find((r) => r.id === agg.restaurantId);
    if (!restaurant) return null;

    const publicRatings: FriendRatingBadge[] = [];
    for (const visit of allVisits) {
      if (visit.restaurantId !== agg.restaurantId || !visit.shared) continue;
      const owner = ctx
        ? getEffectiveOwner(visit.userId, ctx)
        : getUserById(visit.userId);
      if (!owner || owner.privacy !== "public") continue;
      if (!publicRatings.some((p) => p.user.id === owner.id)) {
        publicRatings.push({ user: owner, rating: visit.rating, date: visit.date });
      }
    }

    return {
      restaurant,
      studentsThisMonth: agg.studentsThisMonth,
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
  const friendIds = getFriendsOf(ctx.viewerId, ctx.acceptedFriendIds);
  if (
    ctx.viewerId !== ctx.currentUserId &&
    ctx.acceptedFriendIds &&
    ctx.acceptedFriendIds.includes(ctx.viewerId)
  ) {
    friendIds.add(ctx.currentUserId);
  }

  const allVisits = [...ctx.myRatings, ...SEED_VISITS];
  const result: FriendRatingBadge[] = [];

  for (const visit of allVisits) {
    if (visit.restaurantId !== restaurantId) continue;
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
