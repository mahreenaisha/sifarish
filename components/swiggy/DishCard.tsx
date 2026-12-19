"use client";

import { Minus, Plus, Star, Zap } from "lucide-react";
import type { SwiggyDish } from "@/data/swiggy/types";
import { MockImage } from "./MockImage";
import { VegMark } from "./VegMark";

interface DishCardProps {
  dish: SwiggyDish;
  quantity: number;
  variant?: "menu-grid" | "compact-row" | "meals-grid" | "eatright-row";
  onAdd: (dish: SwiggyDish) => void;
  onIncrement: (dish: SwiggyDish) => void;
  onDecrement: (dishId: string) => void;
}

export function QuantityButton({
  quantity,
  onAdd,
  onInc,
  onDec,
  compact = false,
}: {
  quantity: number;
  onAdd: () => void;
  onInc: () => void;
  onDec: () => void;
  compact?: boolean;
}) {
  if (quantity <= 0) {
    return (
      <button
        type="button"
        onClick={onAdd}
        className={`rounded-[10px] border border-line bg-white font-extrabold text-action-green shadow-[0_2px_8px_rgba(2,6,12,0.1)] transition-transform active:scale-95 ${
          compact ? "px-3 py-1 text-[11px]" : "px-4 py-1.5 text-[12px]"
        }`}
      >
        {compact ? "+" : "ADD"}
      </button>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-between rounded-[10px] border border-action-green/30 bg-white font-extrabold text-action-green shadow-[0_2px_8px_rgba(2,6,12,0.08)] ${
        compact ? "gap-1.5 px-1.5 py-1 text-[11px]" : "gap-2 px-2 py-1.5 text-[12px]"
      }`}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={onDec}
        className="px-0.5 text-action-green"
      >
        <Minus className="h-3 w-3" strokeWidth={3} />
      </button>
      <span className="min-w-[12px] text-center">{quantity}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={onInc}
        className="px-0.5 text-action-green"
      >
        <Plus className="h-3 w-3" strokeWidth={3} />
      </button>
    </div>
  );
}

export function DishCard({
  dish,
  quantity,
  variant = "menu-grid",
  onAdd,
  onIncrement,
  onDecrement,
}: DishCardProps) {
  if (variant === "compact-row") {
    return (
      <div className="w-[104px] shrink-0">
        <div className="relative aspect-square w-full overflow-hidden rounded-[14px] bg-canvas">
          <MockImage src={dish.imageUrl} alt={dish.name} fallbackLabel={dish.name} />
          <div className="absolute right-1.5 bottom-1.5">
            <QuantityButton
              quantity={quantity}
              compact
              onAdd={() => onAdd(dish)}
              onInc={() => onIncrement(dish)}
              onDec={() => onDecrement(dish.id)}
            />
          </div>
        </div>
        <div className="mt-1.5 space-y-0.5">
          <div className="flex items-start gap-1">
            <span className="mt-0.5">
              <VegMark veg={dish.veg} size="xs" />
            </span>
            <p className="line-clamp-2 text-[11px] font-bold leading-tight text-ink">
              {dish.name}
            </p>
          </div>
          <p className="text-[11.5px] font-extrabold text-ink">₹{dish.price}</p>
        </div>
      </div>
    );
  }

  if (variant === "eatright-row") {
    return (
      <div className="w-[152px] shrink-0">
        <div className="relative aspect-square w-full overflow-hidden rounded-[16px] bg-canvas">
          <MockImage src={dish.imageUrl} alt={dish.name} fallbackLabel={dish.name} />
          <span className="absolute top-2 right-2 rounded-lg bg-[#f9a8d4] px-1.5 py-1 text-center text-[8px] font-black leading-none text-ink shadow-sm">
            HIGH
            <br />
            PROTEIN
          </span>
        </div>
        <div className="mt-1.5 space-y-1">
          <div className="flex items-center justify-between gap-1">
            <VegMark veg={dish.veg} size="xs" />
            <span className="inline-flex items-center gap-0.5 rounded bg-mint-soft px-1.5 py-[1px] text-[10px] font-extrabold text-veg">
              <Star className="h-2.5 w-2.5 fill-veg text-veg" />
              {dish.rating.toFixed(1)} ({dish.ratingCount})
            </span>
          </div>
          <h3 className="line-clamp-2 text-[13px] font-extrabold leading-snug text-ink">
            {dish.name}
          </h3>
          {(dish.protein || dish.calories) && (
            <p className="text-[10.5px] font-bold text-[#b45309]">
              {dish.protein} • {dish.calories}
            </p>
          )}
          <div className="flex items-center justify-between pt-0.5">
            <div>
              {dish.originalPrice && (
                <p className="text-[10px] text-muted line-through">
                  ₹{dish.originalPrice}
                </p>
              )}
              <span className="rounded bg-[#fde047] px-1 py-0.5 text-[12px] font-black text-ink">
                ₹{dish.price}
              </span>
            </div>
            <QuantityButton
              quantity={quantity}
              onAdd={() => onAdd(dish)}
              onInc={() => onIncrement(dish)}
              onDec={() => onDecrement(dish.id)}
            />
          </div>
          <p className="truncate text-[10px] text-muted">
            {dish.restaurantName} · {dish.deliveryTime}
          </p>
        </div>
      </div>
    );
  }

  // menu-grid & meals-grid
  const showBillTotal = variant === "meals-grid" && typeof dish.billTotal === "number";

  return (
    <div className={variant === "meals-grid" ? "min-w-0" : "min-w-0"}>
      <div className="relative aspect-square w-full overflow-hidden rounded-[16px] bg-canvas">
        <MockImage src={dish.imageUrl} alt={dish.name} fallbackLabel={dish.name} />
        {dish.badge === "Bestseller" && (
          <span className="absolute bottom-2 left-2 rounded bg-white/95 px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#d94645] shadow-sm">
            ★ Bestseller
          </span>
        )}
        {showBillTotal && (
          <div className="absolute right-2 bottom-2">
            <QuantityButton
              quantity={quantity}
              onAdd={() => onAdd(dish)}
              onInc={() => onIncrement(dish)}
              onDec={() => onDecrement(dish.id)}
            />
          </div>
        )}
      </div>

      <div className="mt-1.5 space-y-0.5">
        {showBillTotal ? (
          <p className="truncate text-[10.5px] font-semibold text-muted">
            {dish.restaurantName} · ★ {dish.rating.toFixed(1)}
          </p>
        ) : (
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1">
              <VegMark veg={dish.veg} size="xs" />
              {dish.badge === "10-15min" ? (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-ink">
                  10-15min
                  <Zap className="h-2.5 w-2.5 fill-swiggy-orange text-swiggy-orange" />
                </span>
              ) : dish.badge === "Bestseller" ? (
                <span className="text-[10px] font-extrabold text-[#d94645]">
                  Bestseller
                </span>
              ) : null}
            </div>
            <span className="inline-flex items-center gap-0.5 rounded bg-mint-soft px-1.5 py-[1px] text-[10px] font-extrabold text-veg">
              <Star className="h-2.5 w-2.5 fill-veg text-veg" />
              {dish.rating.toFixed(1)} ({dish.ratingCount})
            </span>
          </div>
        )}

        <div className="flex items-start gap-1">
          {showBillTotal && (
            <span className="mt-0.5">
              <VegMark veg={dish.veg} size="xs" />
            </span>
          )}
          <h3 className="line-clamp-2 text-[12.5px] font-extrabold leading-snug text-ink">
            {dish.name}
          </h3>
        </div>

        {showBillTotal && (
          <p className="text-[10.5px] text-muted">{dish.deliveryTime}</p>
        )}

        <div className="flex items-center justify-between pt-1">
          <div>
            {dish.originalPrice && (
              <p className="text-[10px] leading-none text-muted line-through">
                ₹{dish.originalPrice}
              </p>
            )}
            <div className="flex items-center gap-1.5">
              <span
                className={`text-[13px] font-black ${
                  showBillTotal ? "text-bill-text" : "text-ink"
                }`}
              >
                ₹{dish.price}
              </span>
              {showBillTotal && (
                <span className="rounded-md bg-bill-bg px-1.5 py-0.5 text-[9.5px] font-bold text-bill-text">
                  Bill Total
                </span>
              )}
            </div>
          </div>

          {!showBillTotal && (
            <QuantityButton
              quantity={quantity}
              onAdd={() => onAdd(dish)}
              onInc={() => onIncrement(dish)}
              onDec={() => onDecrement(dish.id)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
