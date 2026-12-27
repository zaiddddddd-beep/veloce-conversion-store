"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  X,
  Plus,
  Minus,
  Trash2,
  Truck,
  Tag,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { getCrossSellProducts } from "@/lib/cart-logic";
import { PRODUCTS } from "@/lib/products";
import { formatCurrency, formatExactCurrency } from "@/lib/format";
import { ProductArtwork } from "./ProductArtwork";

export function CartDrawer() {
  const {
    cart,
    totals,
    isCartOpen,
    closeCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    applyPromo,
    removePromo,
  } = useStore();

  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const crossSells = useMemo(
    () => getCrossSellProducts(cart, PRODUCTS, 3),
    [cart]
  );

  if (!isCartOpen) return null;

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromo(promoInput);
    if (res.ok) {
      setPromoFeedback({ type: "success", text: res.message });
      setPromoInput("");
    } else {
      setPromoFeedback({ type: "error", text: res.message });
    }
  };

  const handleQuickApply = (code: string) => {
    const res = applyPromo(code);
    if (res.ok) {
      setPromoFeedback({ type: "success", text: res.message });
      setPromoInput("");
    } else {
      setPromoFeedback({ type: "error", text: res.message });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-studio-950/50 backdrop-blur-[2px]"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-md bg-studio-50 h-full flex flex-col shadow-2xl border-l border-studio-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-studio-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-studio-900" />
            <h2 className="text-base font-semibold text-studio-900">
              Your Studio Cart
            </h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-studio-100 text-studio-700">
              {totals.itemCount}
            </span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="p-1.5 rounded-full text-studio-500 hover:text-studio-900 hover:bg-studio-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Free Shipping Progress Bar */}
        <div className="px-5 py-3.5 bg-studio-100/80 border-b border-studio-200">
          <div className="flex items-center gap-2 text-xs font-medium text-studio-800 mb-2">
            <Truck className="w-4 h-4 text-terracotta-500 shrink-0" />
            {totals.subtotal === 0 ? (
              <span>
                Free express shipping on orders over{" "}
                <strong>${totals.freeShippingThreshold}</strong>
              </span>
            ) : totals.freeShippingRemaining > 0 ? (
              <span>
                Add{" "}
                <strong className="text-studio-950">
                  {formatExactCurrency(totals.freeShippingRemaining)}
                </strong>{" "}
                more for <strong>free express shipping!</strong>
              </span>
            ) : (
              <span className="text-emerald-800 font-semibold">
                Unlocked! Your order qualifies for Free Express Shipping.
              </span>
            )}
          </div>
          <div
            className="w-full h-2 rounded-full bg-studio-200 overflow-hidden"
            role="progressbar"
            aria-valuenow={totals.freeShippingProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Free shipping progress"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                totals.freeShippingRemaining === 0 && totals.subtotal > 0
                  ? "bg-emerald-600"
                  : "bg-terracotta-500"
              }`}
              style={{ width: `${totals.freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {cart.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 rounded-full bg-studio-200/70 mx-auto flex items-center justify-center text-studio-600 mb-3">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-studio-900">
                Your cart is currently empty
              </p>
              <p className="text-xs text-studio-500 mt-1 mb-5">
                Explore precision keyboards, lighting, and desk architecture.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-studio-900 text-white text-xs font-medium hover:bg-studio-800"
              >
                Continue Exploring
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-studio-200">
              {cart.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="py-3.5 first:pt-0 flex gap-3.5"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="w-20 h-16 rounded-lg overflow-hidden border border-studio-200 shrink-0 bg-studio-100"
                  >
                    <ProductArtwork
                      kind={item.artworkKind}
                      primaryHex={item.variantColorHex}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-medium text-studio-900 hover:underline line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-studio-500 flex items-center gap-1.5 mt-0.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-studio-300 inline-block"
                            style={{ backgroundColor: item.variantColorHex }}
                          />
                          {item.variantName}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-studio-900 font-mono">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center rounded-full border border-studio-300 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.variantId,
                              item.quantity - 1
                            )
                          }
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="p-1.5 text-studio-600 hover:text-studio-900"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span
                          className="px-2.5 text-xs font-mono font-medium text-studio-900"
                          data-testid={`qty-${item.productId}`}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.variantId,
                              item.quantity + 1
                            )
                          }
                          aria-label={`Increase quantity of ${item.name}`}
                          className="p-1.5 text-studio-600 hover:text-studio-900"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(item.productId, item.variantId)
                        }
                        aria-label={`Remove ${item.name} from cart`}
                        className="text-xs text-studio-500 hover:text-red-600 inline-flex items-center gap-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Smart Cross-Sell / Upsell Module */}
          {crossSells.length > 0 && (
            <div className="pt-4 border-t border-studio-200">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-studio-700">
                  <Sparkles className="w-3.5 h-3.5 text-terracotta-500" />
                  Complete Your Desk
                </span>
                <span className="text-[11px] text-studio-500">
                  1-click studio pairings
                </span>
              </div>
              <div className="space-y-2.5">
                {crossSells.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-studio-200 hover:border-studio-300 transition-colors"
                  >
                    <div className="w-14 h-11 rounded-md overflow-hidden border border-studio-100 shrink-0">
                      <ProductArtwork
                        kind={product.artworkKind}
                        primaryHex={product.variants[0].colorHex}
                        secondaryHex={product.variants[0].secondaryHex}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-studio-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-xs font-mono text-studio-600">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart(product, product.variants[0], 1, true)
                      }
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-studio-900 text-white text-xs font-medium hover:bg-terracotta-500 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Promo / Coupon Code Engine */}
          {cart.length > 0 && (
            <div className="pt-4 border-t border-studio-200">
              <label
                htmlFor="cart-promo-input"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-studio-700 mb-2"
              >
                <Tag className="w-3.5 h-3.5" />
                Promo Code
              </label>

              {totals.appliedPromo ? (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-mono font-semibold">
                        {totals.appliedPromo.code}
                      </span>
                      <span className="text-emerald-700 ml-1.5">
                        — {totals.appliedPromo.description}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removePromo();
                      setPromoFeedback(null);
                    }}
                    className="text-emerald-700 hover:text-emerald-950 font-medium underline ml-2"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <input
                    id="cart-promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter code (e.g. WELCOME10)"
                    className="flex-1 h-9 px-3 rounded-lg border border-studio-300 bg-white text-xs font-mono uppercase placeholder:normal-case placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-studio-900"
                  />
                  <button
                    type="submit"
                    className="px-4 h-9 rounded-lg bg-studio-900 text-white text-xs font-medium hover:bg-studio-800 transition-colors"
                  >
                    Apply
                  </button>
                </form>
              )}

              {/* Quick-apply hint pills */}
              {!totals.appliedPromo && (
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[11px] text-studio-500">Try:</span>
                  {["WELCOME10", "SAVE25", "FREESHIP"].map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleQuickApply(code)}
                      className="text-[11px] font-mono px-2 py-0.5 rounded border border-studio-300 bg-white text-studio-700 hover:border-studio-900 hover:text-studio-950 transition-colors"
                    >
                      {code}
                    </button>
                  ))}
                </div>
              )}

              {(promoFeedback || totals.promoError) && (
                <p
                  role="status"
                  className={`mt-2 text-xs flex items-start gap-1.5 ${
                    promoFeedback?.type === "success" && !totals.promoError
                      ? "text-emerald-700"
                      : "text-red-600"
                  }`}
                >
                  {promoFeedback?.type === "success" && !totals.promoError ? (
                    <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  )}
                  <span>{totals.promoError ?? promoFeedback?.text}</span>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {cart.length > 0 && (
          <div className="p-5 bg-white border-t border-studio-200 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-studio-600">
                <span>Subtotal</span>
                <span className="font-mono text-studio-900">
                  {formatExactCurrency(totals.subtotal)}
                </span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Promo ({totals.appliedPromo?.code})</span>
                  <span className="font-mono">
                    -{formatExactCurrency(totals.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-studio-600">
                <span>Shipping</span>
                <span className="font-mono text-studio-900">
                  {totals.shippingCost === 0
                    ? "FREE"
                    : formatExactCurrency(totals.shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-studio-600">
                <span>Estimated Tax</span>
                <span className="font-mono text-studio-900">
                  {formatExactCurrency(totals.tax)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-studio-950 pt-2 border-t border-studio-200">
                <span>Estimated Total</span>
                <span className="font-mono" data-testid="cart-total">
                  {formatExactCurrency(totals.total)}
                </span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full h-11 rounded-full bg-studio-900 text-white text-sm font-medium hover:bg-terracotta-500 transition-colors flex items-center justify-center gap-2"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
