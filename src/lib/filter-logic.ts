import { FilterState, Product, ProductCategory, SortOption } from "./types";

export const CATEGORIES: Array<ProductCategory | "All"> = [
  "All",
  "Keyboards",
  "Lighting",
  "Desk Mats",
  "Audio",
  "Stands & Docks",
  "Accessories",
];

export const DEFAULT_FILTERS: FilterState = {
  search: "",
  category: "All",
  minPrice: null,
  maxPrice: null,
  minRating: 0,
  inStockOnly: false,
  sort: "featured",
};

const VALID_CATEGORIES = new Set<string>(CATEGORIES);
const VALID_SORTS = new Set<SortOption>([
  "featured",
  "price-asc",
  "price-desc",
  "rating-desc",
]);

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState
): Product[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category !== "All" && product.category !== filters.category) {
      return false;
    }

    if (filters.minPrice !== null && product.price < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice !== null && product.price > filters.maxPrice) {
      return false;
    }

    if (filters.minRating > 0 && product.rating < filters.minRating) {
      return false;
    }

    if (filters.inStockOnly && !product.inStock) {
      return false;
    }

    if (query.length > 0) {
      const haystack = [
        product.name,
        product.tagline,
        product.category,
        product.description,
        ...product.tags,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "rating-desc":
      sorted.sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.reviewCount - a.reviewCount;
      });
      break;
    case "featured":
    default:
      sorted.sort((a, b) => a.featuredRank - b.featuredRank);
      break;
  }

  return sorted;
}

export function parseFiltersFromSearchParams(
  params: URLSearchParams | { get: (key: string) => string | null }
): FilterState {
  const search = params.get("q") ?? "";
  const rawCategory = params.get("category") ?? "All";
  const category = VALID_CATEGORIES.has(rawCategory)
    ? (rawCategory as ProductCategory | "All")
    : "All";

  const rawMinPrice = params.get("minPrice");
  const rawMaxPrice = params.get("maxPrice");
  const minPrice =
    rawMinPrice !== null && rawMinPrice !== "" && !Number.isNaN(Number(rawMinPrice))
      ? Number(rawMinPrice)
      : null;
  const maxPrice =
    rawMaxPrice !== null && rawMaxPrice !== "" && !Number.isNaN(Number(rawMaxPrice))
      ? Number(rawMaxPrice)
      : null;

  const rawRating = params.get("rating");
  const minRating =
    rawRating !== null && !Number.isNaN(Number(rawRating))
      ? Math.max(0, Math.min(5, Number(rawRating)))
      : 0;

  const inStockOnly = params.get("inStock") === "true";

  const rawSort = params.get("sort") ?? "featured";
  const sort = VALID_SORTS.has(rawSort as SortOption)
    ? (rawSort as SortOption)
    : "featured";

  return {
    search,
    category,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    sort,
  };
}

export function serializeFiltersToSearchParams(
  filters: FilterState
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.search.trim()) {
    params.set("q", filters.search.trim());
  }
  if (filters.category !== "All") {
    params.set("category", filters.category);
  }
  if (filters.minPrice !== null) {
    params.set("minPrice", String(filters.minPrice));
  }
  if (filters.maxPrice !== null) {
    params.set("maxPrice", String(filters.maxPrice));
  }
  if (filters.minRating > 0) {
    params.set("rating", String(filters.minRating));
  }
  if (filters.inStockOnly) {
    params.set("inStock", "true");
  }
  if (filters.sort !== "featured") {
    params.set("sort", filters.sort);
  }

  return params;
}
