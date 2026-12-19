"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { SwiggyDish } from "@/data/swiggy/types";
import { BottomSheet } from "./BottomSheet";
import { MockImage } from "./MockImage";
import { VegMark } from "./VegMark";

interface CustomizationSheetProps {
  dish: SwiggyDish | null;
  onClose: () => void;
  onConfirm: (dish: SwiggyDish, qty: number, addonsTotal: number, addonLabels: string[]) => void;
}

export function CustomizationSheet({
  dish,
  onClose,
  onConfirm,
}: CustomizationSheetProps) {
  const [qty, setQty] = useState(1);
  const [singleChoice, setSingleChoice] = useState<Record<string, string>>({});
  const [multiChoice, setMultiChoice] = useState<Record<string, string[]>>({});

  useEffect(() => {
    setQty(1);
    setSingleChoice({});
    setMultiChoice({});
  }, [dish?.id]);

  const groups = dish?.customizable ?? [];

  let addonsTotal = 0;
  const addonLabels: string[] = [];

  for (const g of groups) {
    if (g.mode === "single") {
      const id = singleChoice[g.id];
      const opt = g.options.find((o) => o.id === id);
      if (opt) {
        addonsTotal += opt.priceDelta;
        addonLabels.push(opt.name);
      }
    } else {
      const ids = multiChoice[g.id] ?? [];
      for (const id of ids) {
        const opt = g.options.find((o) => o.id === id);
        if (opt) {
          addonsTotal += opt.priceDelta;
          addonLabels.push(opt.name);
        }
      }
    }
  }

  const unitPrice = (dish?.price ?? 0) + addonsTotal;
  const totalPrice = unitPrice * qty;

  const toggleMulti = (groupId: string, optionId: string, maxSelect: number) => {
    setMultiChoice((prev) => {
      const current = prev[groupId] ?? [];
      if (current.includes(optionId)) {
        return { ...prev, [groupId]: current.filter((x) => x !== optionId) };
      }
      if (current.length >= maxSelect) return prev;
      return { ...prev, [groupId]: [...current, optionId] };
    });
  };

  return (
    <BottomSheet open={Boolean(dish)} onClose={onClose}>
      {dish && (
        <>
          {/* Sheet Header */}
          <div className="flex items-center gap-3 border-b border-divider bg-white px-4 py-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[10px] bg-canvas">
              <MockImage src={dish.imageUrl} alt={dish.name} />
            </div>
            <h2 className="truncate text-[14.5px] font-extrabold text-ink">
              {dish.name}
            </h2>
          </div>

          {/* Scrollable Groups */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 no-scrollbar">
            {groups.map((group) => (
              <section key={group.id}>
                <h3 className="text-[14px] font-extrabold text-ink">{group.title}</h3>
                <p className="text-[11.5px] text-muted">{group.subtitle}</p>

                <div className="mt-2.5 overflow-hidden rounded-[18px] bg-white px-3.5 py-1 shadow-[0_1px_4px_rgba(2,6,12,0.04)]">
                  {group.options.map((opt) => {
                    const selected =
                      group.mode === "single"
                        ? singleChoice[group.id] === opt.id
                        : (multiChoice[group.id] ?? []).includes(opt.id);

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          if (group.mode === "single") {
                            setSingleChoice((p) => ({
                              ...p,
                              [group.id]: p[group.id] === opt.id ? "" : opt.id,
                            }));
                          } else {
                            toggleMulti(group.id, opt.id, group.maxSelect);
                          }
                        }}
                        className="flex w-full items-start justify-between gap-3 border-b border-divider py-3 text-left last:border-b-0"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5">
                            <VegMark veg={opt.veg} size="xs" />
                          </span>
                          <div>
                            {opt.tag && (
                              <p
                                className={`text-[10px] font-extrabold ${
                                  opt.tag === "Bestseller"
                                    ? "text-swiggy-orange"
                                    : "text-[#be185d]"
                                }`}
                              >
                                {opt.tag}
                              </p>
                            )}
                            <p className="text-[13px] font-semibold leading-snug text-ink">
                              {opt.name}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5 pt-0.5">
                          <span className="text-[12px] font-bold text-ink-soft">
                            + ₹{opt.priceDelta}
                          </span>
                          {group.mode === "single" ? (
                            <span
                              className={`flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 ${
                                selected ? "border-action-green" : "border-subtle"
                              }`}
                            >
                              {selected && (
                                <span className="h-2 w-2 rounded-full bg-action-green" />
                              )}
                            </span>
                          ) : (
                            <span
                              className={`flex h-4.5 w-4.5 items-center justify-center rounded-[4px] border-2 ${
                                selected
                                  ? "border-action-green bg-action-green text-white"
                                  : "border-subtle bg-white"
                              }`}
                            >
                              {selected && <span className="text-[10px] font-black">✓</span>}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* Sticky Footer */}
          <div className="flex items-center gap-3 border-t border-divider bg-white px-4 py-3">
            <div className="flex h-11 items-center gap-3 rounded-[12px] border border-line bg-white px-3 text-action-green">
              <button
                type="button"
                aria-label="Decrease"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus className="h-4 w-4" strokeWidth={2.8} />
              </button>
              <span className="min-w-[16px] text-center text-[14px] font-extrabold">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase"
                onClick={() => setQty((q) => q + 1)}
              >
                <Plus className="h-4 w-4" strokeWidth={2.8} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onConfirm(dish, qty, addonsTotal, addonLabels);
                onClose();
              }}
              className="h-11 flex-1 rounded-[12px] bg-action-green text-[14px] font-extrabold text-white shadow-sm transition-colors hover:bg-action-green-dark"
            >
              Add Item | ₹{totalPrice}
            </button>
          </div>
        </>
      )}
    </BottomSheet>
  );
}
