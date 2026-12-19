export type PrivacyMode = "public" | "private";

export interface User {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarColor: string;
  avatarUrl?: string;
  bio?: string;
  college: string;
  branch?: string;
  privacy: PrivacyMode;
}

export interface UserProfileOverride {
  name?: string;
  handle?: string;
  bio?: string;
  branch?: string;
  avatarUrl?: string;
}

export type VisitType = "dineout" | "delivery";

export interface RestaurantDeal {
  id: string | number;
  title: string;
  description: string;
  discountPercentage: number;
  coverCharge: number;
  slotGroupName: string;
  offerCategory?: "prebooking" | "walkin";
}

export interface Restaurant {
  id: string;
  mcpId?: string;
  name: string;
  cuisine: string[];
  locality: string;
  area: string;
  address: string;
  distanceKm: number;
  imageUrl: string;
  costForTwo: string;
  avgRating: number;
  timings: string;
  amenities: string[];
  deals: RestaurantDeal[];
  supportsDelivery: boolean;
  source: "mcp" | "fixture";
}

export interface Visit {
  id: string;
  userId: string;
  restaurantId: string;
  rating: number;
  date: string; // YYYY-MM-DD
  shared: boolean;
  visitType?: VisitType;
}

export interface CollegeAggregate {
  restaurantId: string;
  studentsThisMonth: number;
  dineoutCount?: number;
  deliveryCount?: number;
}

export interface SlotDeal {
  itemId: string;
  ticketId: string;
  slotId: number;
  title?: string;
  discountPercentage?: number;
  displayFee?: string;
  bookingPrice?: number;
  isFree?: boolean;
  availableInventory?: number;
  dealCategory?: string;
  soldOut?: boolean;
}

export interface DineoutSlot {
  isFree?: boolean;
  slotId: number;
  displayTime: string;
  reservationTime: number;
  slotGroupName: "Breakfast" | "Lunch" | "Dinner" | string;
  availableInventory: number;
  dateStr?: string;
  deals: SlotDeal[];
}

export interface AvailableSlotsPayload {
  slots: DineoutSlot[];
  restaurantId: string;
  date: string;
  restaurantName?: string;
  latitude: number;
  longitude: number;
}

export interface BookingRecord {
  orderId: string;
  restaurantId: string;
  restaurantName: string;
  reservationDate: string;
  reservationTime: string;
  displayTime: string;
  guestCount: number;
  dealTitle: string;
  status: "confirmed" | "completed" | "cancelled";
  simulated: boolean;
  pointsRedeemed: number;
  discountRupees: number;
  incognito?: boolean;
  createdAt: string;
}

export interface PointsEntry {
  id: string;
  restaurantId: string;
  restaurantName: string;
  delta: number;
  reason: string;
  createdAt: string;
  weekKey: string;
}
