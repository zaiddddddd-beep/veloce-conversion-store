"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  Star,
  ArrowDownRight,
} from "lucide-react";
import { PRODUCTS } from "@/lib/products";
import {
  CATEGORIES,
  DEFAULT_FILTERS,
  filterAndSortProducts,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
} from "@/lib/filter-logic";
import { FilterState, ProductCategory, SortOption } from "@/lib/types";
import { ProductCard } from "./ProductCard";

const PRICE_RANGES: Array<{
  label: string;
  min: number | null;
  max: number | null;
}> = [
  { label: "Any Price", min: null, max: null },
  { label: "Under $75", min: null, max: 75 },
  { label: "$75 – $175", min: 75, max: 175 },
  { label: "$175 – $250", min: 175, max: 250 },
  { label: "$250+", min: 250, max: null },
];

export function StorefrontCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<FilterState>(() =>
    parseFiltersFromSearchParams(searchParams)
  );

  // Sync state if URL query params change externally (e.g. header nav links)
  useEffect(() => {
    setFilters(parseFiltersFromSearchParams(searchParams));
  }, [searchParams]);

  const updateFilters = useCallback(
    (updater: Partial<FilterState>) => {
      setFilters((prev) => {
        const next = { ...prev, ...updater };
        const params = serializeFiltersToSearchParams(next);
        const queryStr = params.toString();
        router.replace(queryStr ? `/?${queryStr}` : "/", { scroll: false });
        return next;
      });
    },
    [router]
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    router.replace("/", { scroll: false });
  }, [router]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(PRODUCTS, filters),
    [filters]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count++;
    if (filters.category !== "All") count++;
    if (filters.minPrice !== null || filters.maxPrice !== null) count++;
    if (filters.minRating > 0) count++;
    if (filters.inStockOnly) count++;
    return count;
  }, [filters]);

  const currentPriceRangeKey = `${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}`;

  return (
    <div>
      {/* Editorial Minimalist Hero */}
      <section className="border-b border-studio-200 bg-studio-100/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-terracotta-600 mb-4">
                Series 03 // Precision Desk Architecture
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-studio-950 leading-[1.06]">
                Tools built for uninterrupted deep work.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-studio-600 max-w-2xl leading-relaxed">
                CNC-milled keyboards, CRI 97+ asymmetric lighting, and American
                walnut desk architecture—engineered to elevate daily craft with
                zero visual noise.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-studio-900 text-white text-sm font-medium hover:bg-terracotta-500 transition-colors"
                >
                  Shop Collection
                  <ArrowDownRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => updateFilters({ category: "Keyboards" })}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-studio-300 bg-white text-studio-800 text-sm font-medium hover:border-studio-900 transition-colors"
                >
                  Explore Keyboards
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-white border border-studio-200">
                <p className="font-mono text-2xl font-semibold text-studio-950">
                  4.85
                </p>
                <p className="text-studio-500 mt-1">
                  Average studio rating across 1,600+ verified creators
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-studio-200">
                <p className="font-mono text-2xl font-semibold text-studio-950">
                  $150+
                </p>
                <p className="text-studio-500 mt-1">
                  Unlocks free carbon-neutral express dispatch
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog & Filtering Section */}
      <section
        id="catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
      >
        {/* Top Row: Search + Sort */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-studio-200">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-studio-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => updateFilters({ search: e.target.value })}
              placeholder="Search keyboards, walnut, lighting, thunderbolt..."
              aria-label="Search products"
              className="w-full h-11 pl-10 pr-9 rounded-full border border-studio-300 bg-white text-sm text-studio-900 placeholder:text-studio-400 focus:outline-none focus:ring-2 focus:ring-studio-900"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => updateFilters({ search: "" })}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-studio-400 hover:text-studio-900"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-studio-600">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span className="sr-only">Sort products</span>
              <select
                value={filters.sort}
                onChange={(e) =>
                  updateFilters({ sort: e.target.value as SortOption })
                }
                aria-label="Sort products"
                className="h-10 pl-3 pr-8 rounded-full border border-studio-300 bg-white text-xs font-medium text-studio-900 focus:outline-none focus:ring-2 focus:ring-studio-900"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Top Rated</option>
              </select>
            </label>
          </div>
        </div>

        {/* Category Pills */}
        <div
          className="flex flex-wrap items-center gap-2 py-5"
          role="group"
          aria-label="Filter by category"
        >
          {CATEGORIES.map((category) => {
            const active = filters.category === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  updateFilters({ category: category as ProductCategory | "All" })
                }
                aria-pressed={active}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                  active
                    ? "bg-studio-900 text-white"
                    : "bg-white border border-studio-200 text-studio-700 hover:border-studio-400 hover:text-studio-950"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Secondary Filter Bar: Price Range, Rating, In-Stock, Reset */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-studio-100/70 border border-studio-200 mb-8">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-studio-600">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Refine
            </span>

            {/* Price Range */}
            <label className="inline-flex items-center gap-2 text-xs text-studio-700">
              <span>Price:</span>
              <select
                value={currentPriceRangeKey}
                onChange={(e) => {
                  const [minStr, maxStr] = e.target.value.split("-");
                  updateFilters({
                    minPrice: minStr ? Number(minStr) : null,
                    maxPrice: maxStr ? Number(maxStr) : null,
                  });
                }}
                aria-label="Filter by price range"
                className="h-8 px-2.5 rounded-lg border border-studio-300 bg-white text-xs text-studio-900 focus:outline-none focus:ring-2 focus:ring-studio-900"
              >
                {PRICE_RANGES.map((range) => (
                  <option
                    key={range.label}
                    value={`${range.min ?? ""}-${range.max ?? ""}`}
                  >
                    {range.label}
                  </option>
                ))}
              </select>
            </label>

            {/* Min Rating */}
            <label className="inline-flex items-center gap-2 text-xs text-studio-700">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <span>Rating:</span>
              <select
                value={String(filters.minRating)}
                onChange={(e) =>
                  updateFilters({ minRating: Number(e.target.value) })
                }
                aria-label="Filter by minimum rating"
                className="h-8 px-2.5 rounded-lg border border-studio-300 bg-white text-xs text-studio-900 focus:outline-none focus:ring-2 focus:ring-studio-900"
              >
                <option value="0">All ratings</option>
                <option value="4.7">4.7★ &amp; up</option>
                <option value="4.8">4.8★ &amp; up</option>
                <option value="4.9">4.9★ only</option>
              </select>
            </label>

            {/* In-Stock Toggle */}
            <label className="inline-flex items-center gap-2 text-xs text-studio-800 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filters.inStockOnly}
                onChange={(e) =>
                  updateFilters({ inStockOnly: e.target.checked })
                }
                className="w-4 h-4 rounded border-studio-300 accent-studio-900"
              />
              <span>In stock only</span>
            </label>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-studio-600 font-mono">
              Showing{" "}
              <strong className="text-studio-950">
                {filteredProducts.length}
              </strong>{" "}
              of {PRODUCTS.length}
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-studio-300 text-studio-700 hover:border-studio-900 hover:text-studio-950 transition-colors"
              >
                <X className="w-3 h-3" />
                Reset ({activeFilterCount})
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 rounded-2xl border border-dashed border-studio-300 bg-white">
            <p className="text-base font-semibold text-studio-900">
              No studio pieces match those filters
            </p>
            <p className="text-sm text-studio-500 mt-1">
              Try widening your price range, clearing search terms, or viewing
              all categories.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 rounded-full bg-studio-900 text-white text-xs font-medium hover:bg-terracotta-500 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
