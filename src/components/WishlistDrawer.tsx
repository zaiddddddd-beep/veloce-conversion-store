"use client";

import React from "react";
import Link from "next/link";
import { X, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS } from "@/lib/products";
import { formatCurrency } from "@/lib/format";
import { ProductArtwork } from "./ProductArtwork";

export function WishlistDrawer() {
  const {
    wishlist,
    isWishlistOpen,
    closeWishlist,
    toggleWishlist,
    addToCart,
  } = useStore();

  if (!isWishlistOpen) return null;

  const savedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved wishlist"
    >
      <div
        className="fixed inset-0 bg-studio-950/50 backdrop-blur-[2px]"
        onClick={closeWishlist}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md bg-studio-50 h-full flex flex-col shadow-2xl border-l border-studio-200">
        <div className="px-5 py-4 border-b border-studio-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-terracotta-500 fill-terracotta-500" />
            <h2 className="text-base font-semibold text-studio-900">
              Saved Wishlist
            </h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-studio-100 text-studio-700">
              {savedProducts.length}
            </span>
          </div>
          <button
            type="button"
            onClick={closeWishlist}
            aria-label="Close wishlist"
            className="p-1.5 rounded-full text-studio-500 hover:text-studio-900 hover:bg-studio-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {savedProducts.length === 0 ? (
            <div className="text-center py-14">
              <div className="w-12 h-12 rounded-full bg-studio-200/70 mx-auto flex items-center justify-center text-studio-600 mb-3">
                <Heart className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-studio-900">
                No saved studio pieces yet
              </p>
              <p className="text-xs text-studio-500 mt-1">
                Tap the heart icon on any product to build your dream desk
                shortlist.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {savedProducts.map((product) => (
                <li
                  key={product.id}
                  className="p-3 rounded-xl bg-white border border-studio-200 flex gap-3.5"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={closeWishlist}
                    className="w-20 h-16 rounded-lg overflow-hidden border border-studio-100 shrink-0"
                  >
                    <ProductArtwork
                      kind={product.artworkKind}
                      primaryHex={product.variants[0].colorHex}
                      secondaryHex={product.variants[0].secondaryHex}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={closeWishlist}
                      className="text-sm font-medium text-studio-900 hover:underline line-clamp-1"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs font-mono text-studio-600 mt-0.5">
                      {formatCurrency(product.price)}
                    </p>
                    <div className="flex items-center gap-2 mt-2.5">
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => {
                          addToCart(product, product.variants[0], 1, true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-studio-900 text-white text-xs font-medium hover:bg-terracotta-500 disabled:bg-studio-300 disabled:cursor-not-allowed transition-colors"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        {product.inStock ? "Move to Cart" : "Out of Stock"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="p-1.5 text-studio-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
