import {
  COLLEGE_AGGREGATES,
  FRIENDSHIPS,
  RESTAURANTS,
  SEED_LIKES,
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

/* ------------------------------------------------------------------ */
/*  Circle Proof, Stories, Mood Grid, Group Match & Buzzing Lists      */
/* ------------------------------------------------------------------ */

export function formatRelativeDate(dateStr: string, now = new Date()): string {
  const target = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(target.getTime())) return dateStr;
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const targetUtc = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());
  const diffDays = Math.round((todayUtc - targetUtc) / (24 * 60 * 60 * 1000));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 14) return `${diffDays}d ago`;
  return target.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
}

export interface CircleVerdict {
  count: number;
  avg: number | null;
  wouldReturnCount: number;
  deltaVsCampus: number | null;
  verdictLabel: string;
  sortedRatings: FriendRatingBadge[];
}

export function computeCircleVerdict(
  ratings: FriendRatingBadge[],
  campusAvg: number
): CircleVerdict {
  if (ratings.length === 0) {
    return {
      count: 0,
      avg: null,
      wouldReturnCount: 0,
      deltaVsCampus: null,
      verdictLabel: "Be the first from your circle",
      sortedRatings: [],
    };
  }
  const sorted = [...ratings].sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.date.localeCompare(a.date);
  });
  const avg = Math.round((sorted.reduce((sum, r) => sum + r.rating, 0) / sorted.length) * 10) / 10;
  const wouldReturnCount = sorted.filter((r) => r.rating >= 4).length;
  const deltaVsCampus = Math.round((avg - campusAvg) * 10) / 10;

  let verdictLabel = `${wouldReturnCount}/${sorted.length} would return`;
  if (sorted.length === 1) {
    const f = sorted[0];
    verdictLabel =
      f.rating >= 4.5
        ? `${f.user.name} loved it`
        : f.rating >= 4
          ? `${f.user.name} recommends it`
          : `${f.user.name} had mixed thoughts`;
  } else if (wouldReturnCount === sorted.length) {
    verdictLabel = `${sorted.length}/${sorted.length} friends would return`;
  }

  return {
    count: sorted.length,
    avg,
    wouldReturnCount,
    deltaVsCampus,
    verdictLabel,
    sortedRatings: sorted,
  };
}

export interface CircleStoryVisit {
  restaurant: Restaurant;
  rating: number;
  date: string;
  visitType: VisitType;
}

export interface CircleStoryEntry {
  user: User;
  visits: CircleStoryVisit[];
  latestRating: number;
  latestDate: string;
  avgRating: number;
}

export function getCircleStoryEntries(ctx: FeedContext): CircleStoryEntry[] {
  const friendIds = getEffectiveFriendIds(ctx);
  const allVisits = [...ctx.myRatings, ...SEED_VISITS];
  const byUser = new Map<string, CircleStoryVisit[]>();

  for (const visit of allVisits) {
    if (!friendIds.has(visit.userId)) continue;
    if (visit.userId === ctx.viewerId) continue;
    if (ctx.visitType && (visit.visitType ?? "dineout") !== ctx.visitType) continue;
    const owner = getEffectiveOwner(visit.userId, ctx);
    if (!owner || !isVisibleToViewer(visit, owner, ctx.viewerId, friendIds)) continue;
    const restaurant = getRestaurantById(visit.restaurantId);
    if (!restaurant) continue;

    const list = byUser.get(owner.id) ?? [];
    if (!list.some((item) => item.restaurant.id === restaurant.id)) {
      list.push({
        restaurant,
        rating: visit.rating,
        date: visit.date,
        visitType: visit.visitType ?? "dineout",
      });
    } else {
      const idx = list.findIndex((item) => item.restaurant.id === restaurant.id);
      if (visit.date > list[idx].date) {
        list[idx] = {
          restaurant,
          rating: visit.rating,
          date: visit.date,
          visitType: visit.visitType ?? "dineout",
        };
      }
    }
    byUser.set(owner.id, list);
  }

  const entries: CircleStoryEntry[] = [];
  for (const [userId, visits] of byUser.entries()) {
    const user = getEffectiveOwner(userId, ctx);
    if (!user || visits.length === 0) continue;
    visits.sort((a, b) => b.date.localeCompare(a.date));
    const avgRating =
      Math.round((visits.reduce((sum, v) => sum + v.rating, 0) / visits.length) * 10) / 10;
    entries.push({
      user,
      visits,
      latestRating: visits[0].rating,
      latestDate: visits[0].date,
      avgRating,
    });
  }

  return entries.sort((a, b) => b.latestDate.localeCompare(a.latestDate));
}

export type MoodId =
  | "late_night"
  | "cafes"
  | "squad"
  | "date_night"
  | "budget"
  | "chill";

export interface MoodDefinition {
  id: MoodId;
  label: string;
  emoji: string;
  subtitle: string;
  accentFrom: string;
  accentTo: string;
}

export const DINEOUT_MOODS: MoodDefinition[] = [
  {
    id: "cafes",
    label: "Top Cafés",
    emoji: "☕",
    subtitle: "Coffee & catch-ups",
    accentFrom: "#3d2318",
    accentTo: "#1f1512",
  },
  {
    id: "squad",
    label: "Squad Dinner",
    emoji: "🍽️",
    subtitle: "Groups & big tables",
    accentFrom: "#351c47",
    accentTo: "#191322",
  },
  {
    id: "budget",
    label: "Under ₹500",
    emoji: "💸",
    subtitle: "Pocket-friendly picks",
    accentFrom: "#123428",
    accentTo: "#111a18",
  },
  {
    id: "late_night",
    label: "Late Night",
    emoji: "🌙",
    subtitle: "Open past 10:30 PM",
    accentFrom: "#1c2345",
    accentTo: "#121521",
  },
  {
    id: "date_night",
    label: "Date Night",
    emoji: "✨",
    subtitle: "Rated 4.2+ ambience",
    accentFrom: "#4a1b34",
    accentTo: "#1c121b",
  },
  {
    id: "chill",
    label: "Chill & Wi-Fi",
    emoji: "🎧",
    subtitle: "Study or unwind",
    accentFrom: "#1e2e36",
    accentTo: "#12171b",
  },
];

function parseCostValue(costForTwo: string): number {
  const digits = costForTwo.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 9999;
}

export function restaurantMatchesMood(restaurant: Restaurant, moodId: MoodId): boolean {
  const cuisines = restaurant.cuisine.join(" ").toLowerCase();
  const amenities = restaurant.amenities.join(" ").toLowerCase();
  const timings = restaurant.timings.toLowerCase();
  const cost = parseCostValue(restaurant.costForTwo);

  switch (moodId) {
    case "cafes":
      return /cafe|coffee|bakery|dessert|shake|tea/.test(cuisines);
    case "squad":
      return (
        /group|family|seating|buffet|biryani|north indian|chinese/.test(
          `${amenities} ${cuisines}`
        ) || cost >= 600
      );
    case "budget":
      return cost <= 500;
    case "late_night":
      return /11|11:30|12|midnight|1 am/.test(timings);
    case "date_night":
      return restaurant.avgRating >= 4.2 || /rooftop|ambience|ac|romantic|outdoor/.test(amenities);
    case "chill":
      return /wi-fi|wifi|ac|outdoor|cafe|bakery/.test(`${amenities} ${cuisines}`);
  }
}

export interface GroupMemberMatch {
  user: User;
  rating?: number;
  liked: boolean;
  visited: boolean;
}

export type GroupMatchKind = "everyone_loved" | "try_together" | "mixed" | "split";

export interface GroupMatchResult {
  score: number;
  kind: GroupMatchKind;
  headline: string;
  members: GroupMemberMatch[];
}

export function scoreGroupMatch(
  restaurantId: string,
  squadIds: string[],
  ctx: FeedContext,
  likedMap?: Record<string, string[]>
): GroupMatchResult | null {
  if (squadIds.length === 0) return null;
  const friendIds = getEffectiveFriendIds(ctx);
  const allVisits = [...ctx.myRatings, ...SEED_VISITS];
  const members: GroupMemberMatch[] = [];

  for (const uid of squadIds) {
    const user = getEffectiveOwner(uid, ctx);
    if (!user) continue;
    const visibleVisits = allVisits.filter((v) => {
      if (v.userId !== uid || v.restaurantId !== restaurantId) return false;
      if (ctx.visitType && (v.visitType ?? "dineout") !== ctx.visitType) return false;
      return isVisibleToViewer(v, user, ctx.viewerId, friendIds);
    });
    visibleVisits.sort((a, b) => b.date.localeCompare(a.date));
    const latest = visibleVisits[0];
    const likedList = likedMap?.[uid] ?? SEED_LIKES[uid] ?? [];
    const liked = likedList.includes(restaurantId);
    members.push({
      user,
      rating: latest?.rating,
      liked,
      visited: Boolean(latest),
    });
  }

  if (members.length === 0) return null;

  const visitedCount = members.filter((m) => m.visited).length;
  const lovedCount = members.filter((m) => (m.rating ?? 0) >= 4 || m.liked).length;
  const avgRated =
    visitedCount > 0
      ? members
          .filter((m) => m.rating !== undefined)
          .reduce((sum, m) => sum + (m.rating ?? 0), 0) / visitedCount
      : 0;

  if (visitedCount === members.length && avgRated >= 4) {
    return {
      score: 100 + avgRated * 10,
      kind: "everyone_loved",
      headline: `${members.length}/${members.length} friends loved it`,
      members,
    };
  }
  if (visitedCount === 0 && lovedCount === 0) {
    return {
      score: 65,
      kind: "try_together",
      headline: "New for the whole squad",
      members,
    };
  }
  if (lovedCount >= 1 && visitedCount < members.length) {
    const champ = members.find((m) => (m.rating ?? 0) >= 4 || m.liked);
    const untried = members.find((m) => !m.visited);
    return {
      score: 82 + avgRated * 5,
      kind: "mixed",
      headline:
        champ && untried
          ? `${champ.user.name} ${champ.rating ? `${champ.rating}★` : "liked"} · New for ${untried.user.name}`
          : `${lovedCount}/${members.length} vouch for this`,
      members,
    };
  }
  return {
    score: 40 + avgRated * 5,
    kind: "split",
    headline: `${lovedCount}/${members.length} would go back`,
    members,
  };
}

export interface BuzzingListRow {
  restaurant: Restaurant;
  primaryStat: string;
  dealText: string;
  friendBadge?: string;
}

export interface BuzzingListGroup {
  id: string;
  title: string;
  subtitle: string;
  accentColor: string;
  href: string;
  rows: BuzzingListRow[];
}

export function buildFreshBuzzingLists(
  circleItems: FriendsFeedItem[],
  collegeItems: CollegeFeedItem[],
  demoHref: (path: string) => string
): BuzzingListGroup[] {
  const bestCircle = [...circleItems]
    .sort((a, b) => b.avgFriendRating - a.avgFriendRating || b.friendRatings.length - a.friendRatings.length)
    .slice(0, 4)
    .map((item) => ({
      restaurant: item.restaurant,
      primaryStat: `${item.avgFriendRating.toFixed(1)}`,
      dealText: item.restaurant.deals[0]?.title ?? item.restaurant.costForTwo,
      friendBadge:
        item.friendRatings.length === 1
          ? `${item.friendRatings[0].user.name} rated`
          : `${item.friendRatings.length} friends`,
    }));

  const mostVisited = [...collegeItems]
    .sort((a, b) => b.studentsThisMonth - a.studentsThisMonth)
    .slice(0, 4)
    .map((item) => ({
      restaurant: item.restaurant,
      primaryStat: `${item.restaurant.avgRating.toFixed(1)}`,
      dealText: `${item.studentsThisMonth} VIT diners this month`,
      friendBadge: item.publicRatings[0] ? `${item.publicRatings[0].user.name}` : undefined,
    }));

  const allUnique = Array.from(
    new Map(
      [...circleItems.map((c) => c.restaurant), ...collegeItems.map((c) => c.restaurant)].map((r) => [
        r.id,
        r,
      ])
    ).values()
  );

  const bestDeals = [...allUnique]
    .sort(
      (a, b) =>
        (b.deals[0]?.discountPercentage ?? 0) - (a.deals[0]?.discountPercentage ?? 0)
    )
    .slice(0, 4)
    .map((restaurant) => ({
      restaurant,
      primaryStat: `${restaurant.avgRating.toFixed(1)}`,
      dealText:
        restaurant.deals[0]?.coverCharge === 0
          ? `Free · ${restaurant.deals[0].title}`
          : restaurant.deals[0]?.title ?? restaurant.costForTwo,
    }));

  return [
    {
      id: "circle-top",
      title: "Circle's Highest Rated",
      subtitle: "Verified scores from friends you trust",
      accentColor: "#f47b86",
      href: demoHref("/sifarish/trending?mode=dineout&scope=circle"),
      rows: bestCircle,
    },
    {
      id: "campus-buzz",
      title: "Most Revisited at VIT",
      subtitle: "Campus favourites this month",
      accentColor: "#4ade80",
      href: demoHref("/sifarish/trending?mode=dineout&scope=campus"),
      rows: mostVisited,
    },
    {
      id: "student-deals",
      title: "Best Prebook Deals",
      subtitle: "Biggest discounts near Katpadi",
      accentColor: "#fde047",
      href: demoHref("/sifarish/trending?mode=dineout&scope=campus"),
      rows: bestDeals,
    },
  ].filter((g) => g.rows.length > 0);
}
