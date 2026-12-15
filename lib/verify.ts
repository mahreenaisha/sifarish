import type { BookingRecord } from "./types";

export function canRate(restaurantId: string, bookings: BookingRecord[]): boolean {
  return bookings.some(
    (b) =>
      b.restaurantId === restaurantId &&
      (b.status === "confirmed" || b.status === "completed")
  );
}

export function getLatestBookingForRestaurant(
  restaurantId: string,
  bookings: BookingRecord[]
): BookingRecord | undefined {
  return bookings.find(
    (b) =>
      b.restaurantId === restaurantId &&
      (b.status === "confirmed" || b.status === "completed")
  );
}
