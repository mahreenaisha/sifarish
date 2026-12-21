import usersRaw from "@/data/users.json";
import friendshipsRaw from "@/data/friendships.json";
import restaurantsRaw from "@/data/restaurants.json";
import visitsRaw from "@/data/visits.json";
import collegeRaw from "@/data/college.json";
import likesRaw from "@/data/likes.json";
import type { CollegeAggregate, Restaurant, User, Visit } from "./types";

export const USERS: User[] = usersRaw as User[];
export const FRIENDSHIPS: Array<[string, string]> = friendshipsRaw as Array<[string, string]>;
export const RESTAURANTS: Restaurant[] = restaurantsRaw as Restaurant[];
export const SEED_VISITS: Visit[] = visitsRaw as Visit[];
export const COLLEGE_AGGREGATES: CollegeAggregate[] = collegeRaw as CollegeAggregate[];
export const SEED_LIKES: Record<string, string[]> = likesRaw as Record<string, string[]>;

export function getUserById(id: string): User | undefined {
  return USERS.find((u) => u.id === id);
}

export function getRestaurantById(id: string): Restaurant | undefined {
  return RESTAURANTS.find((r) => r.id === id);
}

export function getSeedLikesForUser(userId: string): string[] {
  return SEED_LIKES[userId] ?? [];
}
