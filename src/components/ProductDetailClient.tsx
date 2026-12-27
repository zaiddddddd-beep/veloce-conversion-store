"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  MapPin,
} from "lucide-react";
import { Product } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart-logic";
import { ProductArtwork } from "./ProductArtwork";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, isInWishlist, hydrated } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<"studio" | "blueprint">("studio");
  const [zipCode, setZipCode] = useState("");
  const [shippingEstimate, setShippingEstimate] = useState<string | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const variant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const unitPrice = product.price + (variant.priceDelta ?? 0);
  const saved = hydrated && isInWishlist(product.id);

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyBar(window.scrollY > 480);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleEstimateShipping = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = zipCode.trim();
    if (cleaned.length < 3) {
      setShippingEstimate("Enter a valid 3+ character ZIP or postal code.");
      return;
    }
    const qualifies = unitPrice * quantity >= FREE_SHIPPING_THRESHOLD;
    setShippingEstimate(
      qualifies
        ? `ZIP ${cleaned.toUpperCase()}: Qualifies for FREE Express Delivery (2–3 business days).`
        : `ZIP ${cleaned.toUpperCase()}: Standard $12 (5–7 days) or Express $24 (2–3 days). Free at $${FREE_SHIPPING_THRESHOLD}+.`
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-studio-600 hover:text-studio-950 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Catalog
        </Link>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left: Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-3xl overflow-hidden border border-studio-200 bg-studio-100 aspect-[4/3]">
            <ProductArtwork
              kind={product.artworkKind}
              primaryHex={variant.colorHex}
              secondaryHex={variant.secondaryHex}
              mode={viewMode}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="inline-flex rounded-full border border-studio-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode("studio")}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  viewMode === "studio"
                    ? "bg-studio-900 text-white"
                    : "text-studio-600 hover:text-studio-900"
                }`}
              >
                Studio Finish
              </button>
              <button
                type="button"
                onClick={() => setViewMode("blueprint")}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  viewMode === "blueprint"
                    ? "bg-studio-900 text-white"
                    : "text-studio-600 hover:text-studio-900"
                }`}
              >
                CAD Blueprint
              </button>
            </div>

            <span className="text-xs font-mono text-studio-500">
              SKU: {variant.sku}
            </span>
          </div>

          {/* Technical Specifications */}
          <div className="mt-8 p-6 rounded-2xl bg-white border border-studio-200">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-studio-900 mb-4">
              Technical Specifications
            </h2>
            <dl className="divide-y divide-studio-100 text-sm">
              {Object.entries(product.specs).map(([key, val]) => (
                <div
                  key={key}
                  className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1"
                >
                  <dt className="text-studio-500">{key}</dt>
                  <dd className="font-medium text-studio-900 sm:text-right">
                    {val}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Right: Conversion & Purchase Column */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28 space-y-6">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-wider text-studio-500">
                <span>{product.category}</span>
                <span>·</span>
                <span
                  className={
                    product.inStock ? "text-emerald-700" : "text-red-600"
                  }
                >
                  {product.inStock
                    ? `In Stock (${product.stockCount} ready)`
                    : "Currently Restocking"}
                </span>
              </div>

              <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-studio-950">
                {product.name}
              </h1>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(product.rating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-studio-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-studio-900">
                  {product.rating.toFixed(1)}
                </span>
                <a
                  href="#reviews"
                  className="text-xs text-studio-500 underline hover:text-studio-900"
                >
                  {product.reviewCount} verified reviews
                </a>
              </div>

              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="text-3xl font-semibold font-mono text-studio-950">
                  {formatCurrency(unitPrice)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-base font-mono text-studio-400 line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm text-studio-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Variant Selector */}
            <div className="pt-4 border-t border-studio-200">
              <div className="flex items-center justify-between text-xs mb-3">
                <span className="font-semibold uppercase tracking-wider text-studio-700">
                  Finish / Edition
                </span>
                <span className="text-studio-900 font-medium">
                  {variant.name}
                  {variant.sizeOrEdition ? ` — ${variant.sizeOrEdition}` : ""}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((v, idx) => {
                  const active = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        active
                          ? "border-studio-900 bg-white ring-1 ring-studio-900"
                          : "border-studio-200 bg-studio-50 hover:border-studio-400"
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full border border-studio-300 shrink-0"
                        style={{ backgroundColor: v.colorHex }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-studio-900 truncate">
                          {v.name}
                        </p>
                        {v.sizeOrEdition && (
                          <p className="text-[11px] text-studio-500 truncate">
                            {v.sizeOrEdition}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Add to Cart */}
            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center h-12 rounded-full border border-studio-300 bg-white px-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-studio-600 hover:text-studio-950"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-mono font-semibold text-studio-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2 text-studio-600 hover:text-studio-950"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => addToCart(product, variant, quantity, true)}
                className="flex-1 h-12 rounded-full bg-studio-900 text-white text-sm font-medium hover:bg-terracotta-500 disabled:bg-studio-300 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                {product.inStock
                  ? `Add to Cart — ${formatCurrency(unitPrice * quantity)}`
                  : "Currently Out of Stock"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                className="w-12 h-12 rounded-full border border-studio-300 bg-white flex items-center justify-center text-studio-700 hover:border-studio-900 transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${
                    saved ? "fill-terracotta-500 text-terracotta-500" : ""
                  }`}
                />
              </button>
            </div>

            {/* Highlights */}
            <ul className="space-y-2 pt-2">
              {product.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs text-studio-700"
                >
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Interactive Shipping Estimator */}
            <div className="p-4 rounded-2xl bg-studio-100/80 border border-studio-200 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-studio-900">
                <MapPin className="w-4 h-4 text-terracotta-500" />
                Shipping &amp; Delivery Estimator
              </div>
              <form onSubmit={handleEstimateShipping} className="flex gap-2">
                <input
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  placeholder="Enter ZIP / Postal Code (e.g. 97204)"
                  aria-label="ZIP or postal code"
                  className="flex-1 h-9 px-3 rounded-lg border border-studio-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-studio-900"
                />
                <button
                  type="submit"
                  className="px-3.5 h-9 rounded-lg bg-studio-900 text-white text-xs font-medium hover:bg-studio-800"
                >
                  Estimate
                </button>
              </form>
              {shippingEstimate && (
                <p className="text-xs text-studio-700">{shippingEstimate}</p>
              )}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 pt-2 text-center">
              <div className="p-3 rounded-xl bg-white border border-studio-200">
                <Truck className="w-4 h-4 mx-auto text-studio-700" />
                <p className="text-[11px] font-medium text-studio-900 mt-1.5">
                  Free $150+
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white border border-studio-200">
                <RotateCcw className="w-4 h-4 mx-auto text-studio-700" />
                <p className="text-[11px] font-medium text-studio-900 mt-1.5">
                  30-Day Trial
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white border border-studio-200">
                <ShieldCheck className="w-4 h-4 mx-auto text-studio-700" />
                <p className="text-[11px] font-medium text-studio-900 mt-1.5">
                  2-Yr Warranty
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section
        id="reviews"
        className="mt-16 pt-12 border-t border-studio-200"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-studio-500">
              Verified Studio Feedback
            </p>
            <h2 className="text-2xl font-semibold text-studio-950 mt-1">
              Customer Reviews ({product.reviewCount})
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm text-studio-700">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            <strong className="text-lg font-mono text-studio-950">
              {product.rating.toFixed(1)}
            </strong>
            <span>out of 5.0</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {product.reviews.map((review) => (
            <article
              key={review.id}
              className="p-6 rounded-2xl bg-white border border-studio-200"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <span className="text-xs font-mono text-studio-400">
                  {review.date}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-studio-900">
                {review.title}
              </h3>
              <p className="mt-2 text-sm text-studio-600 leading-relaxed">
                {review.body}
              </p>
              <div className="mt-4 pt-3 border-t border-studio-100 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-studio-900">
                    {review.author}
                  </span>
                  <span className="text-studio-500"> · {review.role}</span>
                </div>
                {review.verified && (
                  <span className="text-emerald-700 font-medium">
                    Verified Buyer
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Related Products */}
      <section className="mt-16 pt-12 border-t border-studio-200">
        <div className="mb-8">
          <p className="text-xs font-mono uppercase tracking-widest text-studio-500">
            Curated Pairings
          </p>
          <h2 className="text-2xl font-semibold text-studio-950 mt-1">
            Pairs Seamlessly With
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel.id} product={rel} />
          ))}
        </div>
      </section>

      {/* Sticky Add-to-Cart Bar */}
      {showStickyBar && product.inStock && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-studio-200 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-studio-950 truncate">
                {product.name}
              </p>
              <p className="text-xs text-studio-500">
                {variant.name} ·{" "}
                <span className="font-mono text-studio-900">
                  {formatCurrency(unitPrice)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => addToCart(product, variant, quantity, true)}
              className="shrink-0 px-5 py-2.5 rounded-full bg-studio-900 text-white text-xs sm:text-sm font-medium hover:bg-terracotta-500 transition-colors"
            >
              Add to Cart — {formatCurrency(unitPrice * quantity)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
