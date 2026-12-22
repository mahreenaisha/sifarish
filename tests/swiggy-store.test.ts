import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { BAKINGO_SEARCH_DISHES, SAVED_ADDRESSES, THEOBROMA_DISHES } from "@/data/swiggy/catalog";
import { getCartTotals, useSwiggyStore } from "@/lib/swiggy-store";

describe("useSwiggyStore cart & totals", () => {
  beforeEach(() => {
    useSwiggyStore.setState({
      activeSubTab: "all",
      vegOnly: false,
      cashbackDismissed: false,
      selectedAddress: null,
      deliveryType: "bolt",
      billExpanded: false,
      selectedPayment: "gpay",
      cart: {},
    });
  });

  it("returns zeroed totals with fallback restaurant metadata when cart is empty", () => {
    const totals = getCartTotals(useSwiggyStore.getState().cart);
    assert.equal(totals.itemCount, 0);
    assert.equal(totals.itemTotal, 0);
    assert.equal(totals.gst, 0);
    assert.equal(totals.toPay, 0);
    assert.equal(totals.savings, 0);
    assert.equal(totals.restaurantName, "Theobroma");
    assert.equal(totals.restaurantId, "theobroma");
  });

  it("adds items, increments quantity, and preserves existing addons on bare repeat add", () => {
    const dish = THEOBROMA_DISHES[0];
    useSwiggyStore.getState().addToCart(dish, 40, ["Gift Note"]);
    useSwiggyStore.getState().addToCart(dish);

    const entry = useSwiggyStore.getState().cart[dish.id];
    assert.equal(entry.quantity, 2);
    assert.equal(entry.addonsTotal, 40);
    assert.deepEqual(entry.addonLabels, ["Gift Note"]);

    // Explicit new addons replace previous selection
    useSwiggyStore.getState().addToCart(dish, 25, ["Candle"]);
    const updated = useSwiggyStore.getState().cart[dish.id];
    assert.equal(updated.quantity, 3);
    assert.equal(updated.addonsTotal, 25);
    assert.deepEqual(updated.addonLabels, ["Candle"]);
  });

  it("decrements quantity and removes the entry when reaching zero", () => {
    const dish = BAKINGO_SEARCH_DISHES[0];
    useSwiggyStore.getState().addToCart(dish);
    useSwiggyStore.getState().addToCart(dish);

    useSwiggyStore.getState().decrementItem(dish.id);
    assert.equal(useSwiggyStore.getState().cart[dish.id]?.quantity, 1);

    useSwiggyStore.getState().decrementItem(dish.id);
    assert.equal(useSwiggyStore.getState().cart[dish.id], undefined);

    // No-op when decrementing absent item
    useSwiggyStore.getState().decrementItem("does-not-exist");
    assert.deepEqual(useSwiggyStore.getState().cart, {});
  });

  it("computes GST, rounded toPay, originalTotal, savings, and active restaurant", () => {
    const dish = BAKINGO_SEARCH_DISHES[0]; // price 149, Bakingo
    useSwiggyStore.getState().addToCart(dish, 20, ["Choco chips"]);
    useSwiggyStore.getState().addToCart(dish);

    const totals = getCartTotals(useSwiggyStore.getState().cart);
    const expectedItemTotal = (dish.price + 20) * 2;
    const expectedGst = Number((expectedItemTotal * 0.18 + 24.13).toFixed(2));
    assert.equal(totals.itemCount, 2);
    assert.equal(totals.itemTotal, expectedItemTotal);
    assert.equal(totals.gst, expectedGst);
    assert.equal(totals.toPay, Math.round(expectedItemTotal + expectedGst));
    assert.equal(totals.originalTotal, totals.toPay + totals.deliveryFee);
    assert.equal(totals.savings, totals.deliveryFee);
    assert.equal(totals.restaurantName, "Bakingo");
    assert.equal(totals.restaurantId, "bakingo");
  });

  it("clears cart and updates UI toggles cleanly", () => {
    const store = useSwiggyStore.getState();
    store.addToCart(THEOBROMA_DISHES[0]);
    store.clearCart();
    assert.deepEqual(useSwiggyStore.getState().cart, {});

    store.toggleVegOnly();
    assert.equal(useSwiggyStore.getState().vegOnly, true);

    store.selectDefaultAddress();
    assert.deepEqual(useSwiggyStore.getState().selectedAddress, SAVED_ADDRESSES[0]);

    store.dismissCashback();
    assert.equal(useSwiggyStore.getState().cashbackDismissed, true);
  });
});
