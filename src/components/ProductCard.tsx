"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Plus, Star } from "lucide-react";
import { Product } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/format";
import { ProductArtwork } from "./ProductArtwork";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist, hydrated } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const variant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const displayPrice = product.price + (variant.priceDelta ?? 0);
  const saved = hydrated && isInWishlist(product.id);

  return (
    <article className="group flex flex-col bg-white rounded-2xl border border-studio-200 overflow-hidden hover:border-studio-400 hover:shadow-md transition-all duration-200">
      {/* Visual Area */}
      <div className="relative aspect-[4/3] bg-studio-100 overflow-hidden">
        <Link
          href={`/products/${product.slug}`}
          className="block w-full h-full focus:outline-none"
        >
          <ProductArtwork
            kind={product.artworkKind}
            primaryHex={variant.colorHex}
            secondaryHex={variant.secondaryHex}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        </Link>

        {/* Top-left badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide ${
                !product.inStock
                  ? "bg-studio-800 text-studio-200"
                  : product.badge === "Low Stock"
                  ? "bg-terracotta-500 text-white"
                  : "bg-studio-900/90 text-white"
              }`}
            >
              {product.badge}
            </span>
          )}
          {product.compareAtPrice && product.inStock && (
            <span className="px-2 py-1 rounded-full text-[11px] font-mono bg-white/90 text-terracotta-600 border border-studio-200">
              Save {formatCurrency(product.compareAtPrice - product.price)}
            </span>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 border border-studio-200 flex items-center justify-center text-studio-600 hover:text-terracotta-500 transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${
              saved ? "fill-terracotta-500 text-terracotta-500" : ""
            }`}
          />
        </button>
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] text-studio-500 font-mono uppercase tracking-wider">
          <span>{product.category}</span>
          <span className="inline-flex items-center gap-1 text-studio-700 font-sans normal-case tracking-normal">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <strong className="font-medium">{product.rating.toFixed(1)}</strong>
            <span className="text-studio-400">({product.reviewCount})</span>
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 text-base font-semibold text-studio-900 group-hover:text-terracotta-600 transition-colors line-clamp-1"
        >
          {product.name}
        </Link>
        <p className="mt-1 text-xs text-studio-600 line-clamp-2 flex-1">
          {product.tagline}
        </p>

        {/* Color Swatches */}
        <div className="mt-3.5 flex items-center gap-2">
          <div className="flex items-center gap-1.5" role="group" aria-label="Color variants">
            {product.variants.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                title={v.name}
                aria-label={`Select ${v.name}`}
                aria-pressed={idx === selectedVariantIdx}
                onClick={() => setSelectedVariantIdx(idx)}
                className={`w-4 h-4 rounded-full border transition-transform ${
                  idx === selectedVariantIdx
                    ? "ring-2 ring-studio-900 ring-offset-1 scale-110 border-studio-400"
                    : "border-studio-300 hover:scale-110"
                }`}
                style={{ backgroundColor: v.colorHex }}
              />
            ))}
          </div>
          <span className="text-[11px] text-studio-500 truncate">
            {variant.name}
          </span>
        </div>

        {/* Price & Quick Add */}
        <div className="mt-4 pt-3.5 border-t border-studio-100 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-semibold font-mono text-studio-950">
              {formatCurrency(displayPrice)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xs font-mono text-studio-400 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addToCart(product, variant, 1, true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-studio-900 text-white text-xs font-medium hover:bg-terracotta-500 disabled:bg-studio-200 disabled:text-studio-500 disabled:cursor-not-allowed transition-colors"
          >
            {product.inStock ? (
              <>
                <Plus className="w-3.5 h-3.5" />
                Add to Cart
              </>
            ) : (
              "Sold Out"
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
