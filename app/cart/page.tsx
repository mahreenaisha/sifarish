"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  MoreVertical,
  Navigation,
  Receipt,
  Sparkles,
  Tag,
  Zap,
} from "lucide-react";
import { GroupedCard, GroupedRow } from "@/components/swiggy/GroupedCardList";
import { QuantityButton } from "@/components/swiggy/DishCard";
import { SegmentedToggle } from "@/components/swiggy/SegmentedToggle";
import { VegMark } from "@/components/swiggy/VegMark";
import { SAVED_ADDRESSES, THEOBROMA_DISHES } from "@/data/swiggy/catalog";
import { getCartTotals, useSwiggyStore } from "@/lib/swiggy-store";

export default function CartPage() {
  const router = useRouter();
  const [metaTab, setMetaTab] = useState("delivery");
  const [cutlery, setCutlery] = useState(false);

  const {
    cart,
    selectedAddress,
    deliveryType,
    billExpanded,
    selectAddress,
    selectDefaultAddress,
    setDeliveryType,
    toggleBillExpanded,
    addToCart,
    decrementItem,
  } = useSwiggyStore();

  const totals = getCartTotals(cart);
  const hasAddress = Boolean(selectedAddress);

  if (totals.itemCount === 0) {
    return (
      <div className="flex h-full flex-col bg-canvas">
        <header className="flex items-center gap-2 border-b border-divider bg-white px-3.5 py-3">
          <button
            type="button"
            aria-label="Back"
            onClick={() => router.push("/")}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[15.5px] font-extrabold text-ink">Cart</h1>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-swiggy-soft text-3xl">
            🧁
          </div>
          <h2 className="mt-3 text-[16px] font-extrabold text-ink">
            Your cart is empty
          </h2>
          <p className="mt-1 text-[12.5px] text-muted">
            Add a dish from Theobroma or load the demo pastry to preview Checkout.
          </p>
          <div className="mt-4 flex flex-col gap-2 w-full max-w-[240px]">
            <button
              type="button"
              onClick={() => addToCart(THEOBROMA_DISHES[0])}
              className="rounded-[12px] bg-action-green py-3 text-[13px] font-extrabold text-white"
            >
              Load Theobroma demo item
            </button>
            <Link
              href="/restaurant-menu/theobroma"
              className="rounded-[12px] border border-line bg-white py-3 text-[13px] font-extrabold text-ink"
            >
              Browse Theobroma menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-canvas">
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Header switches from crisp white (no address) to warm burgundy-orange Bolt gradient (screenshots #16 -> #18) */}
        <header
          style={
            hasAddress
              ? {
                  background:
                    "linear-gradient(135deg, #4f140f 0%, #7d2515 55%, #b34922 100%)",
                }
              : undefined
          }
          className={
            hasAddress
              ? "px-3.5 pt-3 pb-4 text-white"
              : "bg-white px-3.5 pt-3 pb-3 text-ink"
          }
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-start gap-2">
              <button
                type="button"
                aria-label="Back"
                onClick={() => router.push("/")}
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-[15px] font-extrabold leading-tight">
                  {totals.restaurantName}
                </h1>
                {hasAddress && selectedAddress && (
                  <button
                    type="button"
                    onClick={() =>
                      selectAddress(
                        selectedAddress.id === SAVED_ADDRESSES[0].id
                          ? SAVED_ADDRESSES[1]
                          : SAVED_ADDRESSES[0]
                      )
                    }
                    className="mt-0.5 flex max-w-[205px] items-center gap-1 text-left text-[11px] font-medium text-white/90"
                  >
                    <Navigation className="h-3 w-3 shrink-0 fill-white" />
                    <span className="truncate">
                      <strong>{selectedAddress.label}</strong> | {selectedAddress.line}
                    </span>
                    <ChevronDown className="h-3 w-3 shrink-0" />
                  </button>
                )}
              </div>
            </div>

            {hasAddress ? (
              <div className="flex shrink-0 items-center gap-1.5">
                <div className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-dashed border-white/60 bg-black/15 text-center leading-none">
                  <span className="text-[6.5px] font-black uppercase tracking-wider text-white/90">
                    Fast
                  </span>
                  <span className="inline-flex items-center text-[10px] font-black">
                    Bolt
                    <Zap className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
                  </span>
                </div>
                <MoreVertical className="h-4.5 w-4.5 text-white/90" />
              </div>
            ) : null}
          </div>

          {/* Mint Savings Strip */}
          <div
            className={`mt-2.5 flex items-center gap-1.5 rounded-[12px] px-3 py-2 text-[11.5px] font-bold ${
              hasAddress
                ? "bg-white/15 text-white"
                : "border border-mint-border bg-mint-soft text-veg"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>₹{totals.savings} saved! With Swiggy One benefits</span>
          </div>
        </header>

        <div className="space-y-3.5 px-3.5 pt-3.5 pb-6">
          {/* Cart Items Card */}
          <GroupedCard className="p-3.5">
            <div className="space-y-3.5">
              {totals.entries.map(({ dish, quantity, addonLabels }) => (
                <div
                  key={dish.id}
                  className="flex items-start justify-between gap-2.5"
                >
                  <div className="flex min-w-0 items-start gap-2">
                    <span className="mt-1">
                      <VegMark veg={dish.veg} size="xs" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold leading-snug text-ink">
                        {dish.name}
                      </p>
                      {addonLabels.length > 0 && (
                        <p className="mt-0.5 truncate text-[10.5px] text-muted">
                          {addonLabels.join(", ")}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => router.push(`/restaurant-menu/${dish.restaurantId}`)}
                        className="mt-0.5 inline-flex items-center text-[11px] font-semibold text-muted"
                      >
                        Customize <ChevronDown className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <QuantityButton
                      quantity={quantity}
                      compact
                      onAdd={() => addToCart(dish)}
                      onInc={() => addToCart(dish)}
                      onDec={() => decrementItem(dish.id)}
                    />
                    <span className="min-w-[38px] text-right text-[13px] font-extrabold text-ink">
                      ₹{dish.price * quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3.5 flex gap-2">
              <button
                type="button"
                className="flex-1 rounded-[10px] border border-line bg-surface px-2.5 py-2 text-[11.5px] font-semibold text-ink-soft"
              >
                Cooking requests
              </button>
              <button
                type="button"
                onClick={() => setCutlery((c) => !c)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border px-2.5 py-2 text-[11.5px] font-semibold ${
                  cutlery
                    ? "border-action-green bg-mint-soft text-veg"
                    : "border-line bg-surface text-ink-soft"
                }`}
              >
                <span
                  className={`h-3 w-3 rounded-[3px] border ${
                    cutlery ? "border-veg bg-veg" : "border-subtle bg-white"
                  }`}
                />
                Cutlery Needed
              </button>
            </div>
          </GroupedCard>

          {/* Savings Corner */}
          <div className="space-y-2">
            <p className="px-1 text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-muted">
              Savings Corner
            </p>
            <GroupedCard>
              <GroupedRow
                icon={
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-swiggy-orange text-white">
                    <Tag className="h-3.5 w-3.5" />
                  </span>
                }
                title="Apply Coupon"
                subtitle="Unlock TRYNEW with items worth ₹54"
              />
              <GroupedRow
                icon={
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e11d48] text-[10px] font-black lowercase text-white">
                    one
                  </span>
                }
                title={`Free delivery savings of ₹${totals.deliveryFee}`}
                trailing={
                  <span className="text-[12px] font-extrabold text-action-green">
                    ✓ Applied
                  </span>
                }
              />
            </GroupedCard>
          </div>

          {/* Delivery Type / Tip / Instructions */}
          <GroupedCard className="p-3">
            <SegmentedToggle
              variant="dark"
              activeId={metaTab}
              onChange={setMetaTab}
              items={[
                { id: "delivery", label: "Delivery Type" },
                { id: "tip", label: "Tip" },
                { id: "instructions", label: "Instructions" },
              ]}
            />

            <div className="mt-2 divide-y divide-divider px-1">
              <button
                type="button"
                disabled={!hasAddress}
                onClick={() => setDeliveryType("bolt")}
                className="flex w-full items-center justify-between py-3 text-left disabled:opacity-55"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-1 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 ${
                      hasAddress && deliveryType === "bolt"
                        ? "border-swiggy-orange"
                        : "border-subtle"
                    }`}
                  >
                    {hasAddress && deliveryType === "bolt" && (
                      <span className="h-2.5 w-2.5 rounded-full bg-swiggy-orange" />
                    )}
                  </span>
                  <div>
                    <p className="inline-flex items-center gap-0.5 text-[13px] font-black text-ink">
                      Bolt
                      <Zap className="h-3 w-3 fill-swiggy-orange text-swiggy-orange" />
                    </p>
                    <p className="text-[11px] text-muted">
                      {hasAddress
                        ? "Lightning fast delivery"
                        : "Add address to check delivery time"}
                    </p>
                  </div>
                </div>
                {hasAddress && (
                  <span className="text-[12px] font-extrabold text-swiggy-orange">
                    10-15 mins
                  </span>
                )}
              </button>

              <button
                type="button"
                disabled={!hasAddress}
                onClick={() => setDeliveryType("eco")}
                className="flex w-full items-center justify-between py-3 text-left disabled:opacity-55"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-1 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 ${
                      hasAddress && deliveryType === "eco"
                        ? "border-swiggy-orange"
                        : "border-subtle"
                    }`}
                  >
                    {hasAddress && deliveryType === "eco" && (
                      <span className="h-2.5 w-2.5 rounded-full bg-swiggy-orange" />
                    )}
                  </span>
                  <div>
                    <p className="text-[13px] font-extrabold text-ink">Eco Saver</p>
                    <p className="text-[11px] text-muted">
                      {hasAddress
                        ? "Lesser CO2 by order grouping"
                        : "Add address to check delivery time"}
                    </p>
                  </div>
                </div>
                {hasAddress && (
                  <span className="text-[12px] font-bold text-ink-soft">
                    25-35 mins
                  </span>
                )}
              </button>
            </div>
          </GroupedCard>

          {/* Expandable To Pay Bill Card (matches screenshots #18 & #19) */}
          <GroupedCard>
            <button
              type="button"
              onClick={toggleBillExpanded}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-action-green text-white">
                  <Receipt className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-[13.5px] font-extrabold text-ink">
                    To Pay{" "}
                    <span className="font-semibold text-muted line-through">
                      ₹{totals.originalTotal}
                    </span>{" "}
                    ₹{totals.toPay}
                  </p>
                  <p className="text-[11px] font-bold text-action-green">
                    ₹{totals.savings} saved on the total!
                  </p>
                </div>
              </div>
              {billExpanded ? (
                <ChevronUp className="h-4.5 w-4.5 text-ink" />
              ) : (
                <ChevronDown className="h-4.5 w-4.5 text-ink" />
              )}
            </button>

            {billExpanded && (
              <div className="space-y-2.5 border-t border-divider px-4 py-3.5 text-[12.5px]">
                <div className="flex justify-between text-ink-soft">
                  <span>Item Total</span>
                  <span className="font-bold text-ink">₹{totals.itemTotal}</span>
                </div>
                <div className="flex justify-between text-ink-soft">
                  <span className="flex items-center gap-1.5">
                    <span className="text-[10.5px] font-black lowercase text-ink">
                      one
                    </span>
                    <span className="underline decoration-dotted">
                      Delivery Fee | 1.7 kms
                    </span>
                  </span>
                  <span className="font-bold">
                    <span className="mr-1 text-muted line-through">
                      ₹{totals.deliveryFee}
                    </span>
                    <span className="text-action-green">FREE</span>
                  </span>
                </div>
                <div className="flex justify-between text-ink-soft">
                  <span>Delivery Tip</span>
                  <span className="font-bold text-swiggy-orange">Add tip</span>
                </div>
                <div className="flex justify-between text-ink-soft">
                  <span className="underline decoration-dotted">
                    GST &amp; Other Charges
                  </span>
                  <span className="font-bold text-ink">₹{totals.gst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-divider pt-2.5 text-[13.5px] font-black text-ink">
                  <span>To Pay</span>
                  <span>₹{totals.toPay}</span>
                </div>
              </div>
            )}
          </GroupedCard>

          <div className="px-1 text-[11px] leading-relaxed text-subtle">
            <p className="font-bold">Cancellation policy:</p>
            <p>
              Please double-check your order and address details. Orders are
              non-refundable once placed.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Sticky CTA: orange address CTA (no address) OR Google Pay + green Pay button */}
      {!hasAddress ? (
        <div className="shrink-0 border-t border-divider bg-white px-4 pt-3 pb-4 shadow-[0_-6px_18px_rgba(2,6,12,0.08)]">
          <div className="mb-3 flex items-start gap-2">
            <Navigation className="mt-0.5 h-4 w-4 shrink-0 fill-swiggy-orange text-swiggy-orange" />
            <p className="text-[13px] font-extrabold leading-snug text-ink">
              Where would you like us to deliver this order?
            </p>
          </div>
          <button
            type="button"
            onClick={selectDefaultAddress}
            className="h-12 w-full rounded-[14px] bg-swiggy-orange text-[14.5px] font-extrabold text-white shadow-sm transition-colors hover:bg-swiggy-hover"
          >
            Add or Select address
          </button>
        </div>
      ) : (
        <div className="flex shrink-0 items-center gap-3 border-t border-divider bg-white px-4 py-3 shadow-[0_-6px_18px_rgba(2,6,12,0.08)]">
          <Link href="/payments" className="min-w-0 flex-1">
            <p className="flex items-center gap-1 text-[9.5px] font-extrabold uppercase tracking-wider text-muted">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#4285f4] via-[#34a853] to-[#ea4335]" />
              Pay Using <ChevronRight className="h-3 w-3 -rotate-90" />
            </p>
            <p className="truncate text-[13.5px] font-extrabold text-ink">
              Google Pay
            </p>
          </Link>
          <Link
            href="/payments"
            className="flex h-12 min-w-[168px] items-center justify-center rounded-[14px] bg-action-green px-5 text-[15px] font-extrabold text-white shadow-sm hover:bg-action-green-dark"
          >
            Pay ₹{totals.toPay}
          </Link>
        </div>
      )}
    </div>
  );
}
