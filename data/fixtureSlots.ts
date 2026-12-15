import type { AvailableSlotsPayload, DineoutSlot, Restaurant } from "@/lib/types";

export const VIT_COORDS = {
  latitude: 12.9692,
  longitude: 79.1559,
};

function formatYmd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildEpoch(dateStr: string, hour24: number, minute: number): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Math.floor(new Date(y, m - 1, d, hour24, minute, 0).getTime() / 1000);
}

const TEMPLATE_TIMES: Array<{
  displayTime: string;
  hour24: number;
  minute: number;
  group: "Breakfast" | "Lunch" | "Dinner";
}> = [
  { displayTime: "09:30 AM", hour24: 9, minute: 30, group: "Breakfast" },
  { displayTime: "10:30 AM", hour24: 10, minute: 30, group: "Breakfast" },
  { displayTime: "12:30 PM", hour24: 12, minute: 30, group: "Lunch" },
  { displayTime: "01:30 PM", hour24: 13, minute: 30, group: "Lunch" },
  { displayTime: "02:30 PM", hour24: 14, minute: 30, group: "Lunch" },
  { displayTime: "07:00 PM", hour24: 19, minute: 0, group: "Dinner" },
  { displayTime: "07:30 PM", hour24: 19, minute: 30, group: "Dinner" },
  { displayTime: "08:00 PM", hour24: 20, minute: 0, group: "Dinner" },
  { displayTime: "08:30 PM", hour24: 20, minute: 30, group: "Dinner" },
  { displayTime: "09:15 PM", hour24: 21, minute: 15, group: "Dinner" },
];

export function generateFixtureSlots(
  restaurant: Pick<Restaurant, "id" | "mcpId" | "name" | "deals">,
  startDateStr?: string
): AvailableSlotsPayload {
  const start = startDateStr ? new Date(`${startDateStr}T00:00:00`) : new Date();
  const baseId = restaurant.mcpId ?? restaurant.id;
  const slots: DineoutSlot[] = [];
  const freeDeal = restaurant.deals.find((d) => d.coverCharge === 0) ?? restaurant.deals[0];

  let counter = 1000;
  for (let offset = 0; offset < 7; offset++) {
    const d = new Date(start);
    d.setDate(start.getDate() + offset);
    const dateStr = formatYmd(d);

    for (const t of TEMPLATE_TIMES) {
      const slotId = counter++;
      const freeTitle = freeDeal?.title ?? "Flat 15% off · Free Table";
      const freePct = freeDeal?.discountPercentage ?? 15;

      slots.push({
        isFree: true,
        slotId,
        displayTime: t.displayTime,
        reservationTime: buildEpoch(dateStr, t.hour24, t.minute),
        slotGroupName: t.group,
        availableInventory: 6,
        dateStr,
        deals: [
          {
            itemId: `${baseId}-free-${slotId}`,
            ticketId: `free-${slotId}`,
            slotId,
            title: freeTitle,
            discountPercentage: freePct,
            displayFee: "Free",
            bookingPrice: 0,
            isFree: true,
            availableInventory: 6,
            dealCategory: "Walk-in",
            soldOut: false,
          },
          ...(t.group === "Dinner"
            ? [
                {
                  itemId: `${baseId}-paid-${slotId}`,
                  ticketId: `paid-${slotId}`,
                  slotId,
                  title: "25% off + Priority Table (Prebook)",
                  discountPercentage: 25,
                  displayFee: "₹100",
                  bookingPrice: 100,
                  isFree: false,
                  availableInventory: 3,
                  dealCategory: "Prebook",
                  soldOut: false,
                },
              ]
            : []),
        ],
      });
    }
  }

  return {
    slots,
    restaurantId: baseId,
    date: formatYmd(start),
    restaurantName: restaurant.name,
    latitude: VIT_COORDS.latitude,
    longitude: VIT_COORDS.longitude,
  };
}
