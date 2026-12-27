import { calculateCartTotals } from "./cart-logic";
import { CheckoutRequest, OrderReceipt } from "./types";

const ORDER_HISTORY_STORAGE_KEY = "veloce_studio_orders_v1";

export interface CheckoutValidationErrors {
  email?: string;
  firstName?: string;
  lastName?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  cardholderName?: string;
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
  items?: string;
}

export function validateCheckoutRequest(
  req: CheckoutRequest
): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};

  if (!req.items || req.items.length === 0) {
    errors.items = "Your cart is empty.";
  }

  if (!req.contact.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.contact.email.trim())) {
    errors.email = "Enter a valid email address for your receipt.";
  }
  if (!req.contact.firstName.trim()) {
    errors.firstName = "First name is required.";
  }
  if (!req.contact.lastName.trim()) {
    errors.lastName = "Last name is required.";
  }
  if (!req.contact.address.trim()) {
    errors.address = "Street address is required.";
  }
  if (!req.contact.city.trim()) {
    errors.city = "City is required.";
  }
  if (!req.contact.state.trim()) {
    errors.state = "State / Province is required.";
  }
  if (!req.contact.postalCode.trim() || req.contact.postalCode.trim().length < 3) {
    errors.postalCode = "Enter a valid postal code.";
  }

  if (!req.payment.cardholderName.trim()) {
    errors.cardholderName = "Name on card is required.";
  }

  const digits = req.payment.cardNumber.replace(/\D/g, "");
  if (digits.length < 15 || digits.length > 16) {
    errors.cardNumber = "Enter a valid 16-digit test card number.";
  }

  if (!/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(req.payment.expiry.trim())) {
    errors.expiry = "Use MM/YY format.";
  }

  if (!/^\d{3,4}$/.test(req.payment.cvc.trim())) {
    errors.cvc = "Enter a 3 or 4 digit CVC.";
  }

  return errors;
}

function detectCardBrand(digits: string): string {
  if (digits.startsWith("4")) return "Visa";
  if (/^5[1-5]/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "American Express";
  return "Card";
}

function formatEstimatedDelivery(shippingMethod: "standard" | "express"): string {
  const now = new Date();
  const minDays = shippingMethod === "express" ? 2 : 5;
  const maxDays = shippingMethod === "express" ? 3 : 7;

  const start = new Date(now.getTime() + minDays * 86400000);
  const end = new Date(now.getTime() + maxDays * 86400000);

  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

export async function processCheckout(
  request: CheckoutRequest
): Promise<{ ok: true; receipt: OrderReceipt } | { ok: false; errors: CheckoutValidationErrors }> {
  const errors = validateCheckoutRequest(request);
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  // Simulated payment gateway authorization delay
  await new Promise((resolve) => setTimeout(resolve, 650));

  const totals = calculateCartTotals(
    request.items,
    request.promoCode,
    request.shippingMethod
  );

  const digits = request.payment.cardNumber.replace(/\D/g, "");
  const randomSuffix = Math.floor(100000 + Math.random() * 900000);
  const receipt: OrderReceipt = {
    orderId: `VEL-${randomSuffix}`,
    createdAt: new Date().toISOString(),
    status: "confirmed",
    estimatedDelivery: formatEstimatedDelivery(request.shippingMethod),
    shippingMethod: request.shippingMethod,
    contact: request.contact,
    cardLast4: digits.slice(-4),
    cardBrand: detectCardBrand(digits),
    items: request.items,
    totals,
  };

  if (typeof window !== "undefined") {
    try {
      const existingRaw = window.localStorage.getItem(ORDER_HISTORY_STORAGE_KEY);
      const existing: OrderReceipt[] = existingRaw ? JSON.parse(existingRaw) : [];
      window.localStorage.setItem(
        ORDER_HISTORY_STORAGE_KEY,
        JSON.stringify([receipt, ...existing].slice(0, 10))
      );
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  return { ok: true, receipt };
}

export function getSavedOrders(): OrderReceipt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDER_HISTORY_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as OrderReceipt[]) : [];
  } catch {
    return [];
  }
}
