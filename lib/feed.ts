import {
  COLLEGE_AGGREGATES,
  FRIENDSHIPS,
  RESTAURANTS,
  SEED_VISITS,
  USERS,
  getRestaurantById,
  getUserById,
} from "./data";
import type { PrivacyMode, Restaurant, User, Visit } from "./types";

export interface FriendRatingBadge {
  user: User;
  rating: number;
  date: string;
}

export interface FriendsFeedItem {
  restaurant: Restaurant;
  friendRatings: FriendRatingBadge[];
  latestDate: string;
  avgFriendRating: number;
}

export interface CollegeFeedItem {
  restaurant: Restaurant;
  studentsThisMonth: number;
}

export interface FeedContext {
  viewerId: string;
  currentUserId: string;
  currentUserPrivacy: PrivacyMode;
  currentUserIncognito: boolean;
  myRatings: Visit[];
  hiddenIds?: string[];
}

export function getFriendsOf(userId: string): Set<string> {
  const friends = new Set<string>();
  for (const [a, b] of FRIENDSHIPS) {
    if (a === userId) friends.add(b);
    if (b === userId) friends.add(a);
  }
  return friends;
}

export function isVisibleToFriends(visit: Visit, owner: User): boolean {
  return !owner.incognito && owner.privacy === "friends" && visit.shared;
}

function getEffectiveOwner(
  userId: string,
  ctx: Pick<FeedContext, "currentUserId" | "currentUserPrivacy" | "currentUserIncognito">
): User | undefined {
  const base = getUserById(userId);
  if (!base) return undefined;
  if (userId === ctx.currentUserId) {
    return {
      ...base,
      privacy: ctx.currentUserPrivacy,
      incognito: ctx.currentUserIncognito,
    };
  }
  return base;
}

export function buildFriendsFeed(ctx: FeedContext): FriendsFeedItem[] {
  const friendIds = getFriendsOf(ctx.viewerId);
  const hiddenSet = new Set(ctx.hiddenIds ?? []);
  const allVisits = [...ctx.myRatings, ...SEED_VISITS];

  const byRestaurant = new Map<string, FriendRatingBadge[]>();

  for (const visit of allVisits) {
    if (hiddenSet.has(visit.restaurantId)) continue;
    if (!friendIds.has(visit.userId)) continue;

    const owner = getEffectiveOwner(visit.userId, ctx);
    if (!owner || !isVisibleToFriends(visit, owner)) continue;

    const list = byRestaurant.get(visit.restaurantId) ?? [];
    // Keep the most recent rating per friend per restaurant
    const existingIdx = list.findIndex((item) => item.user.id === owner.id);
    if (existingIdx >= 0) {
      if (visit.date > list[existingIdx].date) {
        list[existingIdx] = { user: owner, rating: visit.rating, date: visit.date };
      }
    } else {
      list.push({ user: owner, rating: visit.rating, date: visit.date });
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
    });
  }

  items.sort((a, b) => {
    const dateCmp = b.latestDate.localeCompare(a.latestDate);
    if (dateCmp !== 0) return dateCmp;
    return b.avgFriendRating - a.avgFriendRating;
  });

  return items;
}

export function getFriendsVisitedForRestaurant(
  restaurantId: string,
  ctx: FeedContext
): FriendRatingBadge[] {
  const friendIds = getFriendsOf(ctx.viewerId);
  const allVisits = [...ctx.myRatings, ...SEED_VISITS];
  const result: FriendRatingBadge[] = [];

  for (const visit of allVisits) {
    if (visit.restaurantId !== restaurantId) continue;
    if (!friendIds.has(visit.userId)) continue;

    const owner = getEffectiveOwner(visit.userId, ctx);
    if (!owner || !isVisibleToFriends(visit, owner)) continue;

    if (!result.some((r) => r.user.id === owner.id)) {
      result.push({ user: owner, rating: visit.rating, date: visit.date });
    }
  }

  return result.sort((a, b) => b.date.localeCompare(a.date));
}

export function buildCollegeFeed(hiddenIds: string[] = []): CollegeFeedItem[] {
  const hiddenSet = new Set(hiddenIds);
  const items: CollegeFeedItem[] = [];

  for (const agg of COLLEGE_AGGREGATES) {
    if (hiddenSet.has(agg.restaurantId)) continue;
    const restaurant = RESTAURANTS.find((r) => r.id === agg.restaurantId);
    if (!restaurant) continue;
    items.push({
      restaurant,
      studentsThisMonth: agg.studentsThisMonth,
    });
  }

  return items.sort((a, b) => b.studentsThisMonth - a.studentsThisMonth);
}
