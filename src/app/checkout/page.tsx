"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  ShoppingBag,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  EXPRESS_SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
} from "@/lib/cart-logic";
import {
  CheckoutValidationErrors,
  processCheckout,
} from "@/lib/checkoutService";
import { formatCurrency, formatExactCurrency } from "@/lib/format";
import { CheckoutContact, CheckoutPayment, OrderReceipt } from "@/lib/types";
import { ProductArtwork } from "@/components/ProductArtwork";

const INITIAL_CONTACT: CheckoutContact = {
  email: "",
  firstName: "",
  lastName: "",
  address: "",
  apartment: "",
  city: "",
  state: "",
  postalCode: "",
  country: "United States",
};

const INITIAL_PAYMENT: CheckoutPayment = {
  cardholderName: "",
  cardNumber: "",
  expiry: "",
  cvc: "",
};

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export default function CheckoutPage() {
  const {
    cart,
    totals,
    promoCode,
    shippingMethod,
    setShippingMethod,
    applyPromo,
    removePromo,
    clearCart,
    hydrated,
  } = useStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [contact, setContact] = useState<CheckoutContact>(INITIAL_CONTACT);
  const [payment, setPayment] = useState<CheckoutPayment>(INITIAL_PAYMENT);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const [promoInput, setPromoInput] = useState("");
  const [promoMsg, setPromoMsg] = useState<string | null>(null);

  const fillTestCard = () => {
    setPayment({
      cardholderName:
        `${contact.firstName} ${contact.lastName}`.trim() || "Alex Rivera",
      cardNumber: "4242 4242 4242 4242",
      expiry: "12 / 29",
      cvc: "424",
    });
    setErrors((prev) => ({
      ...prev,
      cardholderName: undefined,
      cardNumber: undefined,
      expiry: undefined,
      cvc: undefined,
    }));
  };

  const fillDemoShipping = () => {
    setContact({
      email: "alex.rivera@velocestudio.design",
      firstName: "Alex",
      lastName: "Rivera",
      address: "742 NW Flanders St",
      apartment: "Studio 4B",
      city: "Portland",
      state: "OR",
      postalCode: "97209",
      country: "United States",
    });
    setErrors({});
  };

  const validateStep1 = (): boolean => {
    const stepErrors: CheckoutValidationErrors = {};
    if (
      !contact.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())
    ) {
      stepErrors.email = "Enter a valid email address.";
    }
    if (!contact.firstName.trim()) stepErrors.firstName = "Required.";
    if (!contact.lastName.trim()) stepErrors.lastName = "Required.";
    if (!contact.address.trim()) stepErrors.address = "Required.";
    if (!contact.city.trim()) stepErrors.city = "Required.";
    if (!contact.state.trim()) stepErrors.state = "Required.";
    if (!contact.postalCode.trim() || contact.postalCode.trim().length < 3) {
      stepErrors.postalCode = "Enter a valid postal code.";
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await processCheckout({
      contact,
      shippingMethod,
      payment,
      items: cart,
      promoCode,
    });
    setSubmitting(false);

    if (!result.ok) {
      setErrors(result.errors);
      if (
        result.errors.email ||
        result.errors.firstName ||
        result.errors.address
      ) {
        setStep(1);
      }
      return;
    }

    setReceipt(result.receipt);
    clearCart();
  };

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromo(promoInput);
    setPromoMsg(res.message);
    if (res.ok) setPromoInput("");
  };

  // Order Confirmation Receipt View
  if (receipt) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-3xl bg-white border border-studio-200 p-6 sm:p-10 shadow-sm">
          <div className="flex items-center gap-3 text-emerald-700 mb-4">
            <CheckCircle2 className="w-8 h-8" />
            <div>
              <p className="text-xs font-mono uppercase tracking-widest">
                Order Confirmed
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold text-studio-950">
                Thank you, {receipt.contact.firstName}!
              </h1>
            </div>
          </div>

          <p className="text-sm text-studio-600">
            Your Veloce Studio test order{" "}
            <strong className="font-mono text-studio-950">
              {receipt.orderId}
            </strong>{" "}
            has been confirmed. A receipt has been logged for{" "}
            <strong>{receipt.contact.email}</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6 p-4 rounded-2xl bg-studio-50 border border-studio-200 text-xs">
            <div>
              <p className="text-studio-500 uppercase font-mono">Order ID</p>
              <p className="font-mono font-semibold text-studio-950 mt-1">
                {receipt.orderId}
              </p>
            </div>
            <div>
              <p className="text-studio-500 uppercase font-mono">
                Estimated Delivery
              </p>
              <p className="font-semibold text-studio-950 mt-1">
                {receipt.estimatedDelivery}
              </p>
            </div>
            <div>
              <p className="text-studio-500 uppercase font-mono">Payment</p>
              <p className="font-semibold text-studio-950 mt-1">
                {receipt.cardBrand} •••• {receipt.cardLast4}
              </p>
            </div>
          </div>

          <div className="border-t border-studio-200 pt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-studio-600 mb-3">
              Items Ordered
            </h2>
            <ul className="divide-y divide-studio-100">
              {receipt.items.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-medium text-studio-900">
                      {item.name}{" "}
                      <span className="text-studio-500 font-mono text-xs">
                        × {item.quantity}
                      </span>
                    </p>
                    <p className="text-xs text-studio-500">
                      {item.variantName} · {item.sku}
                    </p>
                  </div>
                  <span className="font-mono font-medium text-studio-900">
                    {formatExactCurrency(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-studio-200 mt-4 pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-studio-600">
              <span>Subtotal</span>
              <span className="font-mono">
                {formatExactCurrency(receipt.totals.subtotal)}
              </span>
            </div>
            {receipt.totals.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({receipt.totals.appliedPromo?.code})</span>
                <span className="font-mono">
                  -{formatExactCurrency(receipt.totals.discount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-studio-600">
              <span>Shipping ({receipt.shippingMethod})</span>
              <span className="font-mono">
                {receipt.totals.shippingCost === 0
                  ? "FREE"
                  : formatExactCurrency(receipt.totals.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between text-studio-600">
              <span>Tax</span>
              <span className="font-mono">
                {formatExactCurrency(receipt.totals.tax)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-studio-950 pt-2 border-t border-studio-200">
              <span>Total Paid</span>
              <span className="font-mono">
                {formatExactCurrency(receipt.totals.total)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-studio-900 text-white text-sm font-medium hover:bg-terracotta-500 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty Cart Guard
  if (hydrated && cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-14 h-14 rounded-full bg-studio-200/70 mx-auto flex items-center justify-center text-studio-600 mb-4">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-semibold text-studio-950">
          Your cart is empty
        </h1>
        <p className="text-sm text-studio-600 mt-2">
          Add studio gear to your cart before starting checkout.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-studio-900 text-white text-sm font-medium hover:bg-terracotta-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Storefront
        </Link>
      </div>
    );
  }

  const qualifiesFreeByThreshold = totals.subtotal >= FREE_SHIPPING_THRESHOLD;
  const qualifiesFreeStandard = totals.qualifiesForFreeShipping;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-studio-600 hover:text-studio-950"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Storefront
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-studio-500">
          <Lock className="w-3.5 h-3.5" />
          Stripe-Style Test Checkout
        </span>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 sm:gap-4 mb-8 text-xs font-medium">
        {[
          { num: 1 as const, label: "1. Contact & Shipping" },
          { num: 2 as const, label: "2. Delivery" },
          { num: 3 as const, label: "3. Payment" },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => {
              if (s.num < step) setStep(s.num);
            }}
            className={`px-3.5 py-1.5 rounded-full border transition-colors ${
              step === s.num
                ? "bg-studio-900 text-white border-studio-900"
                : step > s.num
                ? "bg-emerald-50 text-emerald-800 border-emerald-200 cursor-pointer"
                : "bg-white text-studio-400 border-studio-200 cursor-default"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left: Multi-step Form */}
        <form onSubmit={handleSubmitOrder} className="lg:col-span-7 space-y-6">
          {/* Step 1: Contact & Shipping */}
          {step === 1 && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-studio-200 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-semibold text-studio-950">
                  Contact &amp; Shipping Address
                </h1>
                <button
                  type="button"
                  onClick={fillDemoShipping}
                  className="text-xs font-medium text-terracotta-600 hover:text-terracotta-500 underline"
                >
                  Auto-fill demo address
                </button>
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-medium text-studio-700 mb-1"
                >
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={contact.email}
                  onChange={(e) =>
                    setContact({ ...contact, email: e.target.value })
                  }
                  placeholder="you@studio.com"
                  className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm focus:outline-none focus:ring-2 focus:ring-studio-900"
                />
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="checkout-first"
                    className="block text-xs font-medium text-studio-700 mb-1"
                  >
                    First Name
                  </label>
                  <input
                    id="checkout-first"
                    type="text"
                    value={contact.firstName}
                    onChange={(e) =>
                      setContact({ ...contact, firstName: e.target.value })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm focus:outline-none focus:ring-2 focus:ring-studio-900"
                  />
                  {errors.firstName && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.firstName}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="checkout-last"
                    className="block text-xs font-medium text-studio-700 mb-1"
                  >
                    Last Name
                  </label>
                  <input
                    id="checkout-last"
                    type="text"
                    value={contact.lastName}
                    onChange={(e) =>
                      setContact({ ...contact, lastName: e.target.value })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm focus:outline-none focus:ring-2 focus:ring-studio-900"
                  />
                  {errors.lastName && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium text-studio-700 mb-1"
                >
                  Street Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={contact.address}
                  onChange={(e) =>
                    setContact({ ...contact, address: e.target.value })
                  }
                  placeholder="742 NW Flanders St"
                  className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm focus:outline-none focus:ring-2 focus:ring-studio-900"
                />
                {errors.address && (
                  <p className="text-xs text-red-600 mt-1">{errors.address}</p>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-medium text-studio-700 mb-1"
                  >
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={contact.city}
                    onChange={(e) =>
                      setContact({ ...contact, city: e.target.value })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm focus:outline-none focus:ring-2 focus:ring-studio-900"
                  />
                  {errors.city && (
                    <p className="text-xs text-red-600 mt-1">{errors.city}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="checkout-state"
                    className="block text-xs font-medium text-studio-700 mb-1"
                  >
                    State / Region
                  </label>
                  <input
                    id="checkout-state"
                    type="text"
                    value={contact.state}
                    onChange={(e) =>
                      setContact({ ...contact, state: e.target.value })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm focus:outline-none focus:ring-2 focus:ring-studio-900"
                  />
                  {errors.state && (
                    <p className="text-xs text-red-600 mt-1">{errors.state}</p>
                  )}
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label
                    htmlFor="checkout-zip"
                    className="block text-xs font-medium text-studio-700 mb-1"
                  >
                    Postal Code
                  </label>
                  <input
                    id="checkout-zip"
                    type="text"
                    value={contact.postalCode}
                    onChange={(e) =>
                      setContact({ ...contact, postalCode: e.target.value })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm focus:outline-none focus:ring-2 focus:ring-studio-900"
                  />
                  {errors.postalCode && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.postalCode}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
                className="w-full h-12 rounded-full bg-studio-900 text-white text-sm font-medium hover:bg-terracotta-500 transition-colors"
              >
                Continue to Delivery Method
              </button>
            </div>
          )}

          {/* Step 2: Delivery Method */}
          {step === 2 && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-studio-200 space-y-5">
              <h1 className="text-xl font-semibold text-studio-950">
                Select Delivery Method
              </h1>

              <div className="space-y-3">
                <label
                  className={`flex items-start justify-between gap-4 p-4 rounded-2xl border cursor-pointer transition-colors ${
                    shippingMethod === "standard"
                      ? "border-studio-900 bg-studio-50 ring-1 ring-studio-900"
                      : "border-studio-200 hover:border-studio-400"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === "standard"}
                      onChange={() => setShippingMethod("standard")}
                      className="mt-1 accent-studio-900"
                    />
                    <div>
                      <p className="text-sm font-semibold text-studio-900">
                        Carbon-Neutral Ground
                      </p>
                      <p className="text-xs text-studio-500 mt-0.5">
                        5–7 business days · Fully tracked courier
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-mono font-semibold text-studio-900">
                    {qualifiesFreeStandard
                      ? "FREE"
                      : formatCurrency(STANDARD_SHIPPING_COST)}
                  </span>
                </label>

                <label
                  className={`flex items-start justify-between gap-4 p-4 rounded-2xl border cursor-pointer transition-colors ${
                    shippingMethod === "express"
                      ? "border-studio-900 bg-studio-50 ring-1 ring-studio-900"
                      : "border-studio-200 hover:border-studio-400"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === "express"}
                      onChange={() => setShippingMethod("express")}
                      className="mt-1 accent-studio-900"
                    />
                    <div>
                      <p className="text-sm font-semibold text-studio-900 flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-terracotta-500" />
                        Studio Express Air
                      </p>
                      <p className="text-xs text-studio-500 mt-0.5">
                        2–3 business days · Priority dispatch (Free over $
                        {FREE_SHIPPING_THRESHOLD})
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-mono font-semibold text-studio-900">
                    {qualifiesFreeByThreshold
                      ? "FREE"
                      : formatCurrency(EXPRESS_SHIPPING_COST)}
                  </span>
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 h-12 rounded-full border border-studio-300 text-sm font-medium text-studio-700 hover:border-studio-900"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex-1 h-12 rounded-full bg-studio-900 text-white text-sm font-medium hover:bg-terracotta-500 transition-colors"
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Simulated Stripe Payment */}
          {step === 3 && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-studio-200 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-studio-900" />
                  <h1 className="text-xl font-semibold text-studio-950">
                    Payment Details
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={fillTestCard}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-studio-100 border border-studio-300 text-xs font-mono font-medium text-studio-900 hover:border-terracotta-500 hover:text-terracotta-600 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-terracotta-500" />
                  Fill Test Card 4242
                </button>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Simulated Stripe sandbox checkout — no real card is charged. Use
                the 1-click test card button above.
              </div>

              <div>
                <label
                  htmlFor="card-name"
                  className="block text-xs font-medium text-studio-700 mb-1"
                >
                  Cardholder Name
                </label>
                <input
                  id="card-name"
                  type="text"
                  value={payment.cardholderName}
                  onChange={(e) =>
                    setPayment({ ...payment, cardholderName: e.target.value })
                  }
                  placeholder="Alex Rivera"
                  className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm focus:outline-none focus:ring-2 focus:ring-studio-900"
                />
                {errors.cardholderName && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.cardholderName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="card-number"
                  className="block text-xs font-medium text-studio-700 mb-1"
                >
                  Card Number
                </label>
                <input
                  id="card-number"
                  type="text"
                  inputMode="numeric"
                  value={payment.cardNumber}
                  onChange={(e) =>
                    setPayment({
                      ...payment,
                      cardNumber: formatCardNumber(e.target.value),
                    })
                  }
                  placeholder="4242 4242 4242 4242"
                  className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-studio-900"
                />
                {errors.cardNumber && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.cardNumber}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="card-expiry"
                    className="block text-xs font-medium text-studio-700 mb-1"
                  >
                    Expiration (MM/YY)
                  </label>
                  <input
                    id="card-expiry"
                    type="text"
                    value={payment.expiry}
                    onChange={(e) =>
                      setPayment({ ...payment, expiry: e.target.value })
                    }
                    placeholder="12 / 29"
                    className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-studio-900"
                  />
                  {errors.expiry && (
                    <p className="text-xs text-red-600 mt-1">{errors.expiry}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="card-cvc"
                    className="block text-xs font-medium text-studio-700 mb-1"
                  >
                    CVC
                  </label>
                  <input
                    id="card-cvc"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={payment.cvc}
                    onChange={(e) =>
                      setPayment({
                        ...payment,
                        cvc: e.target.value.replace(/\D/g, ""),
                      })
                    }
                    placeholder="424"
                    className="w-full h-11 px-3.5 rounded-xl border border-studio-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-studio-900"
                  />
                  {errors.cvc && (
                    <p className="text-xs text-red-600 mt-1">{errors.cvc}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 h-12 rounded-full border border-studio-300 text-sm font-medium text-studio-700 hover:border-studio-900"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 h-12 rounded-full bg-studio-900 text-white text-sm font-medium hover:bg-terracotta-500 disabled:bg-studio-400 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  {submitting
                    ? "Authorizing Test Order..."
                    : `Pay ${formatExactCurrency(totals.total)}`}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="p-6 rounded-3xl bg-white border border-studio-200 lg:sticky lg:top-28 space-y-5">
            <h2 className="text-base font-semibold text-studio-950">
              Order Summary ({totals.itemCount})
            </h2>

            <ul className="divide-y divide-studio-100 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="py-3 first:pt-0 flex items-center gap-3"
                >
                  <div className="w-16 h-12 rounded-lg overflow-hidden border border-studio-200 shrink-0">
                    <ProductArtwork
                      kind={item.artworkKind}
                      primaryHex={item.variantColorHex}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-studio-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-studio-500">
                      {item.variantName} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-mono font-semibold text-studio-900">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Promo Code inside Checkout */}
            <div className="pt-4 border-t border-studio-200">
              {totals.appliedPromo ? (
                <div className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                  <span className="inline-flex items-center gap-1.5 font-mono font-semibold">
                    <Tag className="w-3.5 h-3.5" />
                    {totals.appliedPromo.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removePromo();
                      setPromoMsg(null);
                    }}
                    className="underline text-emerald-700"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (WELCOME10)"
                    className="flex-1 h-9 px-3 rounded-lg border border-studio-300 text-xs font-mono uppercase placeholder:normal-case placeholder:font-sans"
                  />
                  <button
                    type="submit"
                    className="px-3.5 h-9 rounded-lg bg-studio-900 text-white text-xs font-medium"
                  >
                    Apply
                  </button>
                </form>
              )}
              {promoMsg && (
                <p className="text-xs text-studio-600 mt-1.5">{promoMsg}</p>
              )}
            </div>

            <div className="pt-4 border-t border-studio-200 space-y-2 text-xs">
              <div className="flex justify-between text-studio-600">
                <span>Subtotal</span>
                <span className="font-mono text-studio-900">
                  {formatExactCurrency(totals.subtotal)}
                </span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Promo Discount</span>
                  <span className="font-mono">
                    -{formatExactCurrency(totals.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-studio-600">
                <span>Shipping ({shippingMethod})</span>
                <span className="font-mono text-studio-900">
                  {totals.shippingCost === 0
                    ? "FREE"
                    : formatExactCurrency(totals.shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-studio-600">
                <span>Estimated Tax (8.25%)</span>
                <span className="font-mono text-studio-900">
                  {formatExactCurrency(totals.tax)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-studio-950 pt-3 border-t border-studio-200">
                <span>Total</span>
                <span className="font-mono">
                  {formatExactCurrency(totals.total)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-studio-500 pt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>30-day studio trial &amp; 2-year hardware warranty included.</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
