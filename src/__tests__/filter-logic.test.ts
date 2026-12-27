import { describe, it, expect } from "vitest";
import {
  DEFAULT_FILTERS,
  filterAndSortProducts,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
} from "@/lib/filter-logic";
import { PRODUCTS } from "@/lib/products";
import { FilterState } from "@/lib/types";

describe("Product Filtering, Sorting & URL Query Sync", () => {
  it("filters by category accurately", () => {
    const keyboards = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTERS,
      category: "Keyboards",
    });

    expect(keyboards.length).toBeGreaterThanOrEqual(3);
    expect(keyboards.every((p) => p.category === "Keyboards")).toBe(true);
  });

  it("filters by search query across name, tagline, description, and tags", () => {
    const results = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTERS,
      search: "walnut",
    });

    expect(results.length).toBeGreaterThanOrEqual(2);
    expect(results.some((p) => p.slug === "monolith-walnut-desk-shelf")).toBe(
      true
    );
    expect(results.some((p) => p.slug === "sculpted-walnut-wrist-rest")).toBe(
      true
    );
  });

  it("filters by price range, minimum rating, and in-stock status together", () => {
    const results = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTERS,
      minPrice: 40,
      maxPrice: 180,
      minRating: 4.8,
      inStockOnly: true,
    });

    expect(results.length).toBeGreaterThan(0);
    for (const p of results) {
      expect(p.price).toBeGreaterThanOrEqual(40);
      expect(p.price).toBeLessThanOrEqual(180);
      expect(p.rating).toBeGreaterThanOrEqual(4.8);
      expect(p.inStock).toBe(true);
    }
  });

  it("sorts by price ascending, price descending, and top rated", () => {
    const asc = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTERS,
      sort: "price-asc",
    });
    for (let i = 1; i < asc.length; i++) {
      expect(asc[i].price).toBeGreaterThanOrEqual(asc[i - 1].price);
    }

    const desc = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTERS,
      sort: "price-desc",
    });
    for (let i = 1; i < desc.length; i++) {
      expect(desc[i].price).toBeLessThanOrEqual(desc[i - 1].price);
    }

    const topRated = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTERS,
      sort: "rating-desc",
    });
    expect(topRated[0].rating).toBeGreaterThanOrEqual(topRated[topRated.length - 1].rating);
  });

  it("round-trips FilterState through URLSearchParams cleanly", () => {
    const active: FilterState = {
      search: "aluminum",
      category: "Keyboards",
      minPrice: 75,
      maxPrice: 250,
      minRating: 4.8,
      inStockOnly: true,
      sort: "price-desc",
    };

    const params = serializeFiltersToSearchParams(active);
    const parsed = parseFiltersFromSearchParams(params);

    expect(parsed).toEqual(active);
  });
});
