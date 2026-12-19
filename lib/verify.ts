import type { BookingRecord, VisitType } from "./types";

export interface DeliveryOrderRef {
  restaurantId: string;
}

export function canRate(
  restaurantId: string,
  bookings: BookingRecord[],
  deliveryOrders: DeliveryOrderRef[] = []
): boolean {
  const hasDineout = bookings.some(
    (b) =>
      b.restaurantId === restaurantId &&
      (b.status === "confirmed" || b.status === "completed")
  );
  const hasDelivery = deliveryOrders.some((o) => o.restaurantId === restaurantId);
  return hasDineout || hasDelivery;
}

export function getRateVisitType(
  restaurantId: string,
  bookings: BookingRecord[],
  deliveryOrders: DeliveryOrderRef[] = []
): VisitType {
  const hasDineout = bookings.some(
    (b) =>
      b.restaurantId === restaurantId &&
      (b.status === "confirmed" || b.status === "completed")
  );
  if (hasDineout) return "dineout";
  return deliveryOrders.some((o) => o.restaurantId === restaurantId)
    ? "delivery"
    : "dineout";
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
