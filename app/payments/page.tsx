"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Percent,
  Plus,
  Wallet,
} from "lucide-react";
import { GroupedCard, GroupedRow } from "@/components/swiggy/GroupedCardList";
import { MORE_PAYMENTS, UPI_APPS } from "@/data/swiggy/catalog";
import { getCartTotals, useSwiggyStore } from "@/lib/swiggy-store";
import { useSifarishStore } from "@/lib/store";
import { getRestaurantById } from "@/lib/data";

export default function PaymentsPage() {
  const router = useRouter();
  const { cart, selectedAddress, selectedPayment, setSelectedPayment, clearCart } =
    useSwiggyStore();
  const { recordDeliveryOrder, incognitoMode } = useSifarishStore();
  const [paid, setPaid] = useState(false);
  const [paidRestaurantId, setPaidRestaurantId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const totals = getCartTotals(cart);
  const displayTotal = totals.toPay > 0 ? totals.toPay : 195;
  const displaySavings = totals.savings > 0 ? totals.savings : 58;
  const displayCount = totals.itemCount > 0 ? totals.itemCount : 1;

  const isSifarishRestaurant = Boolean(
    paidRestaurantId && getRestaurantById(paidRestaurantId)
  );

  const handlePay = () => {
    const restId = totals.restaurantId;
    if (getRestaurantById(restId)) {
      recordDeliveryOrder({
        orderId: `ORD-${Date.now().toString().slice(-6)}`,
        restaurantId: restId,
        restaurantName: totals.restaurantName,
        totalRupees: displayTotal,
        itemCount: displayCount,
        incognito: incognitoMode,
        createdAt: new Date().toISOString(),
      });
    }
    setPaidRestaurantId(restId);
    setPaid(true);
  };

  if (paid) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-white p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-mint-soft text-action-green">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-4 text-[19px] font-black text-ink">
          Order placed (simulated)
        </h1>
        <p className="mt-1.5 text-[12.5px] text-muted">
          {isSifarishRestaurant
            ? `Verified delivery order saved for ${totals.restaurantName}. Rate it on Sifarish to earn +10 pts!`
            : "This payment screen is a UI recreation with mock data. Your Sifarish real-data flow stays under the dedicated Dineout MCP routes."}
        </p>
        {isSifarishRestaurant && paidRestaurantId ? (
          <div className="mt-6 w-full space-y-2.5">
            <button
              type="button"
              onClick={() => {
                clearCart();
                router.push(`/restaurant-menu/${paidRestaurantId}?rate=1`);
              }}
              className="w-full rounded-[14px] bg-swiggy-orange py-3.5 text-[14px] font-extrabold text-white"
            >
              Rate this order (+10 pts)
            </button>
            <button
              type="button"
              onClick={() => {
                clearCart();
                router.push("/sifarish");
              }}
              className="w-full rounded-[14px] border border-line bg-surface py-3 text-[13px] font-bold text-ink"
            >
              Back to Sifarish
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              clearCart();
              router.push("/");
            }}
            className="mt-6 w-full rounded-[14px] bg-swiggy-orange py-3.5 text-[14px] font-extrabold text-white"
          >
            Back to Swiggy Home
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-canvas">
      {/* Top Sticky Header */}
      <header className="shrink-0 bg-white px-3.5 pt-3 pb-3 shadow-[0_1px_4px_rgba(2,6,12,0.04)]">
        <div className="flex items-start gap-2">
          <button
            type="button"
            aria-label="Back"
            onClick={() => router.back()}
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-[15px] font-extrabold text-ink">
              Payment Options
            </h1>
            <p className="text-[11.5px] font-medium text-muted">
              {displayCount} {displayCount === 1 ? "item" : "items"} • Total: ₹
              {displayTotal} •{" "}
              <span className="font-bold text-action-green">
                Savings of ₹{displaySavings}
              </span>
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-3.5 pt-3 pb-8 no-scrollbar">
        {/* Route Timeline (matches screenshot #20) */}
        <div className="flex items-start gap-3 px-1">
          <div className="mt-1 flex flex-col items-center">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-[#4f46e5] bg-white" />
            <span className="h-5 w-[2px] bg-[#4f46e5]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#4f46e5]" />
          </div>
          <div className="min-w-0 space-y-1.5 text-[12px]">
            <p className="truncate font-extrabold text-ink">
              {totals.restaurantName}{" "}
              <span className="font-medium text-muted">
                | Delivery in: 10-15 mins
              </span>
            </p>
            <p className="truncate font-bold text-ink">
              {selectedAddress?.label ?? "PG 2"}{" "}
              <span className="font-medium text-muted">
                | {selectedAddress?.line ?? "Room no. 501, fifth floor, SSM ELITE PG F..."}
              </span>
            </p>
          </div>
        </div>

        {/* Save more with payment offers */}
        {toast && (
          <div className="rounded-xl bg-ink px-3.5 py-2 text-center text-xs font-bold text-white shadow">
            {toast}
          </div>
        )}
        <button
          type="button"
          onClick={() => showToast("Payment offers are simulated — tap Pay via GooglePay to finish")}
          className="flex w-full items-center justify-between rounded-[14px] border border-mint-border bg-mint-soft px-3.5 py-2.5 text-[12px] font-bold text-action-green"
        >
          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-action-green text-white">
              <Percent className="h-3 w-3" strokeWidth={2.8} />
            </span>
            Save more with payment offers
          </span>
          <span className="text-sm">›</span>
        </button>

        {/* Dark Teal Swiggy UPI Banner */}
        <div className="flex items-center justify-between rounded-[20px] bg-gradient-to-r from-[#073d36] via-[#0d5c52] to-[#136f63] px-4 py-4 text-white shadow-sm">
          <div>
            <p className="text-[13.5px] font-extrabold leading-tight">
              UPI payments, now 3X Faster
            </p>
            <p className="mt-0.5 text-[10.5px] text-white/80">
              Unlock faster in-app UPI for instant payments!
            </p>
            <button
              type="button"
              onClick={() => showToast("Swiggy UPI setup is simulated — use Pay via GooglePay")}
              className="mt-3 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-extrabold text-[#0b4f47]"
            >
              Activate in 10s
            </button>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-extrabold tracking-widest text-white/90">
              SWIGGY
            </p>
            <p className="text-[22px] font-black italic leading-none tracking-tight">
              UPI<span className="text-swiggy-orange">▸</span>
            </p>
          </div>
        </div>

        {/* Preferred Payment */}
        <section className="space-y-2">
          <h2 className="px-1 text-[13.5px] font-extrabold text-ink">
            Preferred Payment
          </h2>
          <GroupedCard>
            <div className="border-b border-divider p-4">
              <button
                type="button"
                onClick={() => setSelectedPayment("gpay")}
                className="flex w-full items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-white text-[13px] font-black text-[#4285f4]">
                    G
                  </span>
                  <span className="text-[13.5px] font-extrabold text-ink">
                    Google Pay
                  </span>
                </div>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full ${
                    selectedPayment === "gpay"
                      ? "bg-action-green text-white"
                      : "border border-subtle"
                  }`}
                >
                  {selectedPayment === "gpay" && (
                    <Check className="h-3 w-3" strokeWidth={3} />
                  )}
                </span>
              </button>

              {selectedPayment === "gpay" && (
                <button
                  type="button"
                  onClick={handlePay}
                  className="mt-3.5 h-11 w-full rounded-[12px] bg-action-green text-[13.5px] font-extrabold text-white shadow-sm hover:bg-action-green-dark"
                >
                  Pay via GooglePay
                </button>
              )}
            </div>

            <GroupedRow
              onClick={() => setSelectedPayment("visa")}
              icon={
                <span className="flex h-8 w-10 items-center justify-center rounded-lg border border-line bg-white text-[10px] font-black italic text-[#1e3a8a]">
                  VISA
                </span>
              }
              title={
                <span className="text-[13px] font-bold text-ink">
                  sohel <span className="text-muted">•••• 3999</span>
                </span>
              }
              trailing={
                <span
                  className={`block h-5 w-5 rounded-full border-2 ${
                    selectedPayment === "visa"
                      ? "border-action-green bg-action-green"
                      : "border-subtle"
                  }`}
                />
              }
            />
          </GroupedCard>
        </section>

        {/* Pay by any UPI App */}
        <section className="space-y-2">
          <h2 className="flex items-center gap-1.5 px-1 text-[13.5px] font-extrabold text-ink">
            <span className="text-[11px] font-black italic text-muted">UPI▸</span>
            Pay by any UPI App
          </h2>
          <GroupedCard>
            {UPI_APPS.map((app) => (
              <GroupedRow
                key={app.id}
                onClick={() => setSelectedPayment(app.id)}
                icon={
                  <span
                    style={{ backgroundColor: app.accent }}
                    className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[10px] font-black text-white"
                  >
                    {app.initials}
                  </span>
                }
                title={
                  <span className="inline-flex items-center gap-1.5">
                    {app.title}
                    {app.badge && (
                      <span className="rounded bg-swiggy-orange px-1.5 py-[1px] text-[8.5px] font-black text-white">
                        {app.badge}
                      </span>
                    )}
                  </span>
                }
                subtitle={app.subtitle}
                trailing={
                  app.badge ? undefined : (
                    <span
                      className={`block h-5 w-5 rounded-full border-2 ${
                        selectedPayment === app.id
                          ? "border-action-green bg-action-green"
                          : "border-subtle"
                      }`}
                    />
                  )
                }
              />
            ))}
            <GroupedRow
              onClick={() => showToast("Simulated — select Google Pay above to place order")}
              icon={
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-swiggy-soft text-swiggy-orange">
                  <ChevronDown className="h-4 w-4" />
                </span>
              }
              title={
                <span className="text-[13px] font-extrabold text-swiggy-orange">
                  View all UPI options
                </span>
              }
              trailing={<span />}
            />
          </GroupedCard>
        </section>

        {/* Credit & Debit Cards */}
        <section className="space-y-2">
          <h2 className="px-1 text-[13.5px] font-extrabold text-ink">
            Credit &amp; Debit Cards
          </h2>
          <GroupedCard>
            <GroupedRow
              onClick={() => showToast("Card entry is simulated — use Pay via GooglePay")}
              icon={
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-swiggy-soft text-swiggy-orange">
                  <Plus className="h-4 w-4" strokeWidth={2.8} />
                </span>
              }
              title={
                <span className="text-[13px] font-extrabold text-swiggy-orange">
                  Add New Card
                </span>
              }
              subtitle="Save and Pay via Cards."
              trailing={<span />}
            />
          </GroupedCard>
        </section>

        {/* More Payment Options */}
        <section className="space-y-2">
          <h2 className="px-1 text-[13.5px] font-extrabold text-ink">
            More Payment Options
          </h2>
          <GroupedCard>
            {MORE_PAYMENTS.map((opt) => (
              <GroupedRow
                key={opt.id}
                onClick={() => setSelectedPayment(opt.id)}
                icon={
                  <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-surface text-ink-soft">
                    {opt.id === "wallets" ? (
                      <Wallet className="h-4 w-4" />
                    ) : opt.id === "netbanking" ? (
                      <Building2 className="h-4 w-4" />
                    ) : opt.id === "cred" ? (
                      <span className="text-[9px] font-black">CRED</span>
                    ) : (
                      <CreditCard className="h-4 w-4" />
                    )}
                  </span>
                }
                title={opt.title}
                subtitle={opt.subtitle}
              />
            ))}
          </GroupedCard>
        </section>
      </div>
    </div>
  );
}
