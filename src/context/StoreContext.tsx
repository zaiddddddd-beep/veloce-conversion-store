"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  calculateCartTotals,
  validatePromoCode,
} from "@/lib/cart-logic";
import {
  CartItem,
  CartTotals,
  Product,
  ProductVariant,
  ShippingMethodId,
} from "@/lib/types";

const CART_STORAGE_KEY = "veloce_studio_cart_v1";
const WISHLIST_STORAGE_KEY = "veloce_studio_wishlist_v1";
const PROMO_STORAGE_KEY = "veloce_studio_promo_v1";

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  promoCode: string | null;
  shippingMethod: ShippingMethodId;
  totals: CartTotals;
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  hydrated: boolean;
  addToCart: (
    product: Product,
    variant?: ProductVariant,
    quantity?: number,
    openDrawer?: boolean
  ) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  clearCart: () => void;
  applyPromo: (code: string) => { ok: boolean; message: string };
  removePromo: () => void;
  setShippingMethod: (method: ShippingMethodId) => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  openCart: () => void;
  closeCart: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>("standard");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted state from localStorage on client mount
  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartItem[];
        if (Array.isArray(parsed)) setCart(parsed);
      }

      const savedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist) as string[];
        if (Array.isArray(parsed)) setWishlist(parsed);
      }

      const savedPromo = window.localStorage.getItem(PROMO_STORAGE_KEY);
      if (savedPromo) {
        setPromoCode(savedPromo);
      }
    } catch {
      // Ignore corrupt or blocked storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist cart changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart, hydrated]);

  // Persist wishlist changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist, hydrated]);

  // Persist promo code changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (promoCode) {
        window.localStorage.setItem(PROMO_STORAGE_KEY, promoCode);
      } else {
        window.localStorage.removeItem(PROMO_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [promoCode, hydrated]);

  const totals = useMemo(
    () => calculateCartTotals(cart, promoCode, shippingMethod),
    [cart, promoCode, shippingMethod]
  );

  const addToCart = useCallback(
    (
      product: Product,
      variant?: ProductVariant,
      quantity = 1,
      openDrawer = true
    ) => {
      if (!product.inStock) return;
      const chosen = variant ?? product.variants[0];
      const unitPrice = product.price + (chosen.priceDelta ?? 0);

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            item.productId === product.id && item.variantId === chosen.id
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            category: product.category,
            artworkKind: product.artworkKind,
            variantId: chosen.id,
            variantName: chosen.name,
            variantColorHex: chosen.colorHex,
            sku: chosen.sku,
            unitPrice,
            quantity,
          },
        ];
      });

      if (openDrawer) {
        setIsWishlistOpen(false);
        setIsCartOpen(true);
      }
    },
    []
  );

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      )
    );
  }, []);

  const updateQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(productId, variantId);
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: Math.min(20, quantity) }
            : item
        )
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode(null);
  }, []);

  const applyPromo = useCallback(
    (code: string): { ok: boolean; message: string } => {
      const subtotal = cart.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      );
      const result = validatePromoCode(code, subtotal);
      if (!result.valid || !result.promo) {
        return {
          ok: false,
          message: result.error ?? "Invalid promo code.",
        };
      }
      setPromoCode(result.promo.code);
      return {
        ok: true,
        message: `${result.promo.code} applied — ${result.promo.description}`,
      };
    },
    [cart]
  );

  const removePromo = useCallback(() => {
    setPromoCode(null);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const openCart = useCallback(() => {
    setIsWishlistOpen(false);
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openWishlist = useCallback(() => {
    setIsCartOpen(false);
    setIsWishlistOpen(true);
  }, []);

  const closeWishlist = useCallback(() => setIsWishlistOpen(false), []);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      promoCode,
      shippingMethod,
      totals,
      isCartOpen,
      isWishlistOpen,
      hydrated,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      applyPromo,
      removePromo,
      setShippingMethod,
      toggleWishlist,
      isInWishlist,
      openCart,
      closeCart,
      openWishlist,
      closeWishlist,
    }),
    [
      cart,
      wishlist,
      promoCode,
      shippingMethod,
      totals,
      isCartOpen,
      isWishlistOpen,
      hydrated,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      applyPromo,
      removePromo,
      toggleWishlist,
      isInWishlist,
      openCart,
      closeCart,
      openWishlist,
      closeWishlist,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return ctx;
}
