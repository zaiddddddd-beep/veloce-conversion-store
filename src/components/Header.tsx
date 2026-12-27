"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/format";

export function Header() {
  const { totals, wishlist, openCart, openWishlist, hydrated } = useStore();

  return (
    <header className="sticky top-0 z-40 border-b border-studio-200 bg-studio-50/90 backdrop-blur-md">
      {/* Conversion Announcement Bar */}
      <div className="bg-studio-900 text-studio-100 text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-terracotta-500" />
            Free Express Shipping on orders over $150
          </span>
          <span className="hidden sm:inline text-studio-500">|</span>
          <span className="text-studio-300">
            Use code{" "}
            <strong className="font-mono text-white tracking-wider">
              WELCOME10
            </strong>{" "}
            for 10% off your first studio setup
          </span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <span className="w-8 h-8 rounded-md bg-studio-900 text-studio-50 flex items-center justify-center font-mono text-xs font-semibold tracking-tighter group-hover:bg-terracotta-500 transition-colors">
            VS
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-studio-900 leading-none">
              VELOCE STUDIO
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-studio-500 mt-0.5">
              Desk Architecture
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm text-studio-600"
        >
          <Link
            href="/#catalog"
            className="hover:text-studio-900 transition-colors"
          >
            Catalog
          </Link>
          <Link
            href="/?category=Keyboards#catalog"
            className="hover:text-studio-900 transition-colors"
          >
            Keyboards
          </Link>
          <Link
            href="/?category=Lighting#catalog"
            className="hover:text-studio-900 transition-colors"
          >
            Lighting
          </Link>
          <Link
            href="/?category=Audio#catalog"
            className="hover:text-studio-900 transition-colors"
          >
            Audio
          </Link>
          <Link
            href="/checkout"
            className="hover:text-studio-900 transition-colors"
          >
            Checkout
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={openWishlist}
            aria-label={`Open wishlist (${hydrated ? wishlist.length : 0} saved items)`}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-studio-200 bg-white text-studio-700 hover:border-studio-400 hover:text-studio-900 transition-colors"
          >
            <Heart className="w-4 h-4" />
            {hydrated && wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-terracotta-500 text-white text-[10px] font-semibold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open cart (${hydrated ? totals.itemCount : 0} items)`}
            className="inline-flex items-center gap-2.5 h-10 px-4 rounded-full bg-studio-900 text-studio-50 text-sm font-medium hover:bg-studio-800 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-studio-700 text-xs font-mono">
              {hydrated ? totals.itemCount : 0}
            </span>
            {hydrated && totals.subtotal > 0 && (
              <span className="hidden sm:inline text-xs text-studio-300 font-mono border-l border-studio-700 pl-2">
                {formatCurrency(totals.subtotal)}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
