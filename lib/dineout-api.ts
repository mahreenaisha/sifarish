import { VIT_COORDS, generateFixtureSlots } from "@/data/fixtureSlots";
import { getRestaurantById } from "./data";
import type {
  AvailableSlotsPayload,
  BookingRecord,
  Restaurant,
  RestaurantDeal,
} from "./types";

interface ProxyResponse<T = Record<string, unknown>> {
  ok: boolean;
  simulated?: boolean;
  needsAuth?: boolean;
  data?: T;
  raw?: Record<string, unknown>;
  error?: string;
}

async function callProxy<T>(
  tool: string,
  args: Record<string, unknown>,
  live?: boolean
): Promise<ProxyResponse<T>> {
  try {
    const res = await fetch(`/api/dineout/${tool}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ args, live }),
    });
    return (await res.json()) as ProxyResponse<T>;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export interface RestaurantDetailsResult {
  restaurant: Restaurant;
  simulated: boolean;
  latitude: number;
  longitude: number;
}

export async function fetchRestaurantDetails(
  localId: string
): Promise<RestaurantDetailsResult | null> {
  const local = getRestaurantById(localId);
  if (!local) return null;

  if (!local.mcpId) {
    return {
      restaurant: local,
      simulated: true,
      latitude: VIT_COORDS.latitude,
      longitude: VIT_COORDS.longitude,
    };
  }

  type RemoteRestaurantDetails = {
    restaurant?: {
      id: string;
      name?: string;
      cuisines?: string[];
      locality?: string;
      area?: string;
      address?: string;
      avgRating?: number;
      costForTwo?: string;
      imageUrl?: string;
      mastheadImageUrls?: string[];
      timings?: string;
      deals?: RestaurantDeal[];
    };
    amenities?: string[];
  };

  const res = await callProxy<RemoteRestaurantDetails & { data?: RemoteRestaurantDetails }>(
    "get_restaurant_details",
    {
      restaurantId: local.mcpId,
      latitude: VIT_COORDS.latitude,
      longitude: VIT_COORDS.longitude,
    }
  );

  // Per Swiggy Builders docs, Dineout may return either structuredContent.data or envelope data
  const remote = res.data?.data?.restaurant ?? res.data?.restaurant;
  if (!res.ok || !remote) {
    return {
      restaurant: local,
      simulated: true,
      latitude: VIT_COORDS.latitude,
      longitude: VIT_COORDS.longitude,
    };
  }

  const amenities = res.data?.data?.amenities ?? res.data?.amenities ?? local.amenities;
  const lat =
    typeof res.raw?.latitude === "number" ? res.raw.latitude : VIT_COORDS.latitude;
  const lng =
    typeof res.raw?.longitude === "number" ? res.raw.longitude : VIT_COORDS.longitude;

  return {
    simulated: false,
    latitude: lat,
    longitude: lng,
    restaurant: {
      ...local,
      name: remote.name ?? local.name,
      cuisine: remote.cuisines?.length ? remote.cuisines : local.cuisine,
      locality: remote.locality ?? local.locality,
      area: remote.area ?? local.area,
      address: remote.address ?? local.address,
      avgRating: remote.avgRating ?? local.avgRating,
      costForTwo: remote.costForTwo ?? local.costForTwo,
      imageUrl: remote.mastheadImageUrls?.[0] ?? remote.imageUrl ?? local.imageUrl,
      timings: remote.timings ?? local.timings,
      deals: remote.deals?.length ? remote.deals : local.deals,
      amenities,
      source: "mcp",
    },
  };
}

export async function fetchAvailableSlots(
  restaurant: Restaurant,
  dateStr: string,
  coords: { latitude: number; longitude: number } = VIT_COORDS
): Promise<{ payload: AvailableSlotsPayload; simulated: boolean }> {
  if (!restaurant.mcpId) {
    return {
      payload: generateFixtureSlots(restaurant, dateStr),
      simulated: true,
    };
  }

  const res = await callProxy<AvailableSlotsPayload>("get_available_slots", {
    restaurantId: restaurant.mcpId,
    date: dateStr,
    latitude: coords.latitude,
    longitude: coords.longitude,
  });

  if (!res.ok || !res.data?.slots?.length) {
    return {
      payload: generateFixtureSlots(restaurant, dateStr),
      simulated: true,
    };
  }

  return {
    payload: res.data,
    simulated: false,
  };
}

export async function submitTableBooking(params: {
  restaurant: Restaurant;
  slotId: number;
  itemId: string;
  reservationTime: number;
  displayTime: string;
  dateStr: string;
  guestCount: number;
  dealTitle: string;
  liveBooking: boolean;
  pointsRedeemed: number;
  discountRupees: number;
  coords?: { latitude: number; longitude: number };
}): Promise<{ booking: BookingRecord; fallbackNotice?: string }> {
  const coords = params.coords ?? VIT_COORDS;

  if (params.liveBooking && params.restaurant.mcpId) {
    const res = await callProxy<{
      orderId: string;
      restaurantName?: string;
      reservationDate?: string;
      reservationTime?: string;
      guestCount?: number;
      status?: string;
    }>(
      "book_table",
      {
        restaurantId: params.restaurant.mcpId,
        slotId: params.slotId,
        itemId: params.itemId,
        reservationTime: params.reservationTime,
        guestCount: params.guestCount,
        latitude: coords.latitude,
        longitude: coords.longitude,
      },
      true
    );

    if (res.ok && res.data?.orderId) {
      return {
        booking: {
          orderId: res.data.orderId,
          restaurantId: params.restaurant.id,
          restaurantName: res.data.restaurantName ?? params.restaurant.name,
          reservationDate: res.data.reservationDate ?? params.dateStr,
          reservationTime: String(res.data.reservationTime ?? params.reservationTime),
          displayTime: params.displayTime,
          guestCount: res.data.guestCount ?? params.guestCount,
          dealTitle: params.dealTitle,
          status: "confirmed",
          simulated: false,
          pointsRedeemed: params.pointsRedeemed,
          discountRupees: params.discountRupees,
          createdAt: new Date().toISOString(),
        },
      };
    }

    return {
      fallbackNotice:
        res.error ?? "Swiggy MCP unavailable, saved as a simulated booking.",
      booking: buildSimulatedBooking(params),
    };
  }

  return {
    booking: buildSimulatedBooking(params),
  };
}

function buildSimulatedBooking(params: {
  restaurant: Restaurant;
  dateStr: string;
  displayTime: string;
  reservationTime: number;
  guestCount: number;
  dealTitle: string;
  pointsRedeemed: number;
  discountRupees: number;
}): BookingRecord {
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  return {
    orderId: `SIM-${randomCode}`,
    restaurantId: params.restaurant.id,
    restaurantName: params.restaurant.name,
    reservationDate: params.dateStr,
    reservationTime: String(params.reservationTime),
    displayTime: params.displayTime,
    guestCount: params.guestCount,
    dealTitle: params.dealTitle,
    status: "confirmed",
    simulated: true,
    pointsRedeemed: params.pointsRedeemed,
    discountRupees: params.discountRupees,
    createdAt: new Date().toISOString(),
  };
}

export async function fetchBookingStatus(booking: BookingRecord): Promise<{
  status: BookingRecord["status"];
  simulated: boolean;
}> {
  if (booking.simulated || booking.orderId.startsWith("SIM-")) {
    return { status: booking.status, simulated: true };
  }

  const res = await callProxy<{ status?: string }>("get_booking_status", {
    orderId: booking.orderId,
  });

  if (!res.ok || !res.data?.status) {
    return { status: booking.status, simulated: true };
  }

  const normalized = res.data.status.toLowerCase();
  if (normalized.includes("cancel")) return { status: "cancelled", simulated: false };
  if (normalized.includes("complete")) return { status: "completed", simulated: false };
  return { status: "confirmed", simulated: false };
}
