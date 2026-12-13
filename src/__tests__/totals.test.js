import { describe, expect, it } from "vitest";
import { getTotals } from "../lib/server";

const cart = (price, qty = 1) => [{ id: "x", price, qty }];

describe("getTotals", () => {
  it("charges shipping below the free limit", () => {
    expect(getTotals(cart(500), "").total).toBe(599);
  });

  it("applies a percentage promo code", () => {
    expect(getTotals(cart(10000), "VOLTIX10")).toMatchObject({ discount: 1000, total: 9000 });
  });

  it("refuses a flat code below its minimum", () => {
    expect(getTotals(cart(3000), "WELCOME500")).toMatchObject({ discount: 0, promoWorks: false });
  });

  it("is zero for an empty cart", () => {
    expect(getTotals([], "").total).toBe(0);
  });
});
