import {
  CartItem,
  CartTotals,
  Product,
  PromoCodeDefinition,
  PromoValidationResult,
  ShippingMethodId,
} from "./types";
import { roundMoney } from "./format";

export const FREE_SHIPPING_THRESHOLD = 150;
export const STANDARD_SHIPPING_COST = 12;
export const EXPRESS_SHIPPING_COST = 24;
export const ESTIMATED_TAX_RATE = 0.0825;

export const PROMO_CODES: Record<string, PromoCodeDefinition> = {
  WELCOME10: {
    code: "WELCOME10",
    type: "percentage",
    value: 10,
    description: "10% off your entire studio order",
  },
  SAVE25: {
    code: "SAVE25",
    type: "fixed",
    value: 25,
    minSubtotal: 150,
    description: "$25 off orders of $150 or more",
  },
  FREESHIP: {
    code: "FREESHIP",
    type: "free_shipping",
    value: 0,
    description: "Complimentary standard shipping on any order",
  },
  CREATOR15: {
    code: "CREATOR15",
    type: "percentage",
    value: 15,
    minSubtotal: 250,
    description: "15% off studio bundles over $250",
  },
};

export function validatePromoCode(
  rawCode: string | null | undefined,
  subtotal: number
): PromoValidationResult {
  const normalized = (rawCode ?? "").trim().toUpperCase();
  if (!normalized) {
    return { valid: false, error: "Enter a promo code to apply." };
  }

  const promo = PROMO_CODES[normalized];
  if (!promo) {
    return {
      valid: false,
      error: `Code "${normalized}" is not recognized. Try WELCOME10, SAVE25, or FREESHIP.`,
    };
  }

  if (promo.minSubtotal && subtotal < promo.minSubtotal) {
    const needed = roundMoney(promo.minSubtotal - subtotal);
    return {
      valid: false,
      error: `Add $${needed.toFixed(2)} more to unlock ${promo.code} (min. $${promo.minSubtotal}).`,
    };
  }

  return { valid: true, promo };
}

export function calculateCartTotals(
  items: CartItem[],
  rawPromoCode: string | null = null,
  shippingMethod: ShippingMethodId = "standard"
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  );

  let appliedPromo: PromoCodeDefinition | null = null;
  let promoError: string | null = null;

  if (rawPromoCode && rawPromoCode.trim().length > 0) {
    const validation = validatePromoCode(rawPromoCode, subtotal);
    if (validation.valid && validation.promo) {
      appliedPromo = validation.promo;
    } else {
      promoError = validation.error ?? "Invalid promo code.";
    }
  }

  let discount = 0;
  if (appliedPromo && subtotal > 0) {
    if (appliedPromo.type === "percentage") {
      discount = roundMoney((subtotal * appliedPromo.value) / 100);
    } else if (appliedPromo.type === "fixed") {
      discount = roundMoney(Math.min(subtotal, appliedPromo.value));
    }
  }

  const qualifiesByThreshold = subtotal >= FREE_SHIPPING_THRESHOLD;
  const qualifiesByPromo = appliedPromo?.type === "free_shipping";
  const qualifiesForFreeShipping =
    subtotal > 0 && (qualifiesByThreshold || qualifiesByPromo);

  let shippingCost = 0;
  if (subtotal > 0) {
    if (shippingMethod === "express") {
      shippingCost = qualifiesByThreshold ? 0 : EXPRESS_SHIPPING_COST;
    } else {
      shippingCost = qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_COST;
    }
  }

  const taxableAmount = Math.max(0, roundMoney(subtotal - discount));
  const tax = roundMoney(taxableAmount * ESTIMATED_TAX_RATE);
  const total = roundMoney(taxableAmount + shippingCost + tax);

  const freeShippingRemaining = roundMoney(
    Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return {
    itemCount,
    subtotal,
    discount,
    shippingCost,
    tax,
    total,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    freeShippingRemaining,
    freeShippingProgress,
    qualifiesForFreeShipping,
    appliedPromo,
    promoError,
  };
}

export function getCrossSellProducts(
  cartItems: CartItem[],
  allProducts: Product[],
  limit = 3
): Product[] {
  const inCartIds = new Set(cartItems.map((item) => item.productId));
  const priorityScores = new Map<string, number>();

  for (const item of cartItems) {
    const product = allProducts.find((p) => p.id === item.productId);
    if (!product) continue;
    for (const compId of product.complementaryIds) {
      if (!inCartIds.has(compId)) {
        priorityScores.set(compId, (priorityScores.get(compId) ?? 0) + 10);
      }
    }
  }

  const candidates = allProducts.filter(
    (p) => p.inStock && !inCartIds.has(p.id)
  );

  return candidates
    .sort((a, b) => {
      const scoreDiff =
        (priorityScores.get(b.id) ?? 0) - (priorityScores.get(a.id) ?? 0);
      if (scoreDiff !== 0) return scoreDiff;
      // Prefer lower-priced accessories as impulse add-ons when scores tie
      return a.price - b.price;
    })
    .slice(0, limit);
}
