import { describe, it, expect } from "vitest";
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
  getCrossSellProducts,
  STANDARD_SHIPPING_COST,
  validatePromoCode,
} from "@/lib/cart-logic";
import { PRODUCTS } from "@/lib/products";
import { CartItem } from "@/lib/types";

function makeCartItem(
  productId: string,
  unitPrice: number,
  quantity = 1
): CartItem {
  return {
    productId,
    slug: `slug-${productId}`,
    name: `Product ${productId}`,
    category: "Keyboards",
    artworkKind: "keyboard-compact",
    variantId: "v1",
    variantName: "Obsidian",
    variantColorHex: "#1c1c1e",
    sku: `SKU-${productId}`,
    unitPrice,
    quantity,
  };
}

describe("Cart Totals, Free Shipping Threshold & Promo Engine", () => {
  it("calculates free shipping remaining and charges standard shipping below $150", () => {
    const items = [makeCartItem("vel-mat-01", 68, 1)];
    const totals = calculateCartTotals(items, null, "standard");

    expect(totals.subtotal).toBe(68);
    expect(totals.shippingCost).toBe(STANDARD_SHIPPING_COST);
    expect(totals.qualifiesForFreeShipping).toBe(false);
    expect(totals.freeShippingRemaining).toBe(FREE_SHIPPING_THRESHOLD - 68);
    expect(totals.freeShippingProgress).toBe(Math.round((68 / 150) * 100));
    expect(totals.discount).toBe(0);
    expect(totals.total).toBeGreaterThan(68 + STANDARD_SHIPPING_COST);
  });

  it("unlocks free express and standard shipping once subtotal reaches $150", () => {
    const items = [makeCartItem("vel-kb-01", 229, 1)];
    const standardTotals = calculateCartTotals(items, null, "standard");
    const expressTotals = calculateCartTotals(items, null, "express");

    expect(standardTotals.qualifiesForFreeShipping).toBe(true);
    expect(standardTotals.shippingCost).toBe(0);
    expect(standardTotals.freeShippingRemaining).toBe(0);
    expect(standardTotals.freeShippingProgress).toBe(100);
    expect(expressTotals.shippingCost).toBe(0);
  });

  it("applies WELCOME10 percentage discount case-insensitively", () => {
    const items = [makeCartItem("vel-kb-01", 200, 1)];
    const totals = calculateCartTotals(items, "  welcome10 ", "standard");

    expect(totals.appliedPromo?.code).toBe("WELCOME10");
    expect(totals.discount).toBe(20);
    expect(totals.promoError).toBeNull();
    // Tax is computed on post-discount amount (180 * 0.0825 = 14.85)
    expect(totals.tax).toBe(14.85);
    expect(totals.total).toBe(194.85);
  });

  it("enforces $150 minimum subtotal for SAVE25 and succeeds above threshold", () => {
    const underResult = validatePromoCode("SAVE25", 100);
    expect(underResult.valid).toBe(false);
    expect(underResult.error).toContain("$50.00");

    const items = [makeCartItem("vel-st-01", 189, 1)];
    const overTotals = calculateCartTotals(items, "SAVE25", "standard");
    expect(overTotals.appliedPromo?.code).toBe("SAVE25");
    expect(overTotals.discount).toBe(25);
    expect(overTotals.promoError).toBeNull();
  });

  it("waives standard shipping with FREESHIP promo on small orders", () => {
    const items = [makeCartItem("vel-acc-01", 44, 1)];
    const totals = calculateCartTotals(items, "FREESHIP", "standard");

    expect(totals.appliedPromo?.code).toBe("FREESHIP");
    expect(totals.shippingCost).toBe(0);
    expect(totals.qualifiesForFreeShipping).toBe(true);
  });

  it("returns clear error for unrecognized promo code", () => {
    const res = validatePromoCode("NOTREAL99", 200);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("not recognized");
  });

  it("prioritizes complementary in-stock cross-sell products not already in cart", () => {
    // Forma 75 keyboard has complementaryIds: ["vel-acc-01", "vel-acc-02", "vel-mat-01"]
    const items = [makeCartItem("vel-kb-01", 229, 1)];
    const suggestions = getCrossSellProducts(items, PRODUCTS, 3);

    expect(suggestions).toHaveLength(3);
    expect(suggestions.every((p) => p.inStock)).toBe(true);
    expect(suggestions.every((p) => p.id !== "vel-kb-01")).toBe(true);
    const ids = suggestions.map((p) => p.id);
    expect(ids).toContain("vel-acc-01");
    expect(ids).toContain("vel-acc-02");
  });
});
