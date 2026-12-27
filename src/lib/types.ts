export type ProductCategory =
  | "Keyboards"
  | "Lighting"
  | "Desk Mats"
  | "Audio"
  | "Stands & Docks"
  | "Accessories";

export type ArtworkKind =
  | "keyboard-compact"
  | "keyboard-split"
  | "lamp-bar"
  | "lamp-desk"
  | "desk-mat"
  | "headphones"
  | "mic-condenser"
  | "monitor-stand"
  | "usb-dock"
  | "wrist-rest"
  | "cable-coiled"
  | "desk-tray"
  | "macropad"
  | "laptop-stand";

export interface ProductVariant {
  id: string;
  name: string;
  colorHex: string;
  secondaryHex?: string;
  sku: string;
  sizeOrEdition?: string;
  priceDelta?: number;
}

export interface ProductReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  badge?: string;
  featuredRank: number;
  artworkKind: ArtworkKind;
  variants: ProductVariant[];
  specs: Record<string, string>;
  highlights: string[];
  tags: string[];
  complementaryIds: string[];
  reviews: ProductReview[];
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  category: ProductCategory;
  artworkKind: ArtworkKind;
  variantId: string;
  variantName: string;
  variantColorHex: string;
  sku: string;
  unitPrice: number;
  quantity: number;
}

export type PromoType = "percentage" | "fixed" | "free_shipping";

export interface PromoCodeDefinition {
  code: string;
  type: PromoType;
  value: number;
  minSubtotal?: number;
  description: string;
}

export interface PromoValidationResult {
  valid: boolean;
  promo?: PromoCodeDefinition;
  error?: string;
}

export type ShippingMethodId = "standard" | "express";

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingCost: number;
  tax: number;
  total: number;
  freeShippingThreshold: number;
  freeShippingRemaining: number;
  freeShippingProgress: number;
  qualifiesForFreeShipping: boolean;
  appliedPromo: PromoCodeDefinition | null;
  promoError: string | null;
}

export type SortOption = "featured" | "price-asc" | "price-desc" | "rating-desc";

export interface FilterState {
  search: string;
  category: ProductCategory | "All";
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number;
  inStockOnly: boolean;
  sort: SortOption;
}

export interface CheckoutContact {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  apartment?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CheckoutPayment {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
}

export interface CheckoutRequest {
  contact: CheckoutContact;
  shippingMethod: ShippingMethodId;
  payment: CheckoutPayment;
  items: CartItem[];
  promoCode: string | null;
}

export interface OrderReceipt {
  orderId: string;
  createdAt: string;
  status: "confirmed";
  estimatedDelivery: string;
  shippingMethod: ShippingMethodId;
  contact: CheckoutContact;
  cardLast4: string;
  cardBrand: string;
  items: CartItem[];
  totals: CartTotals;
}
