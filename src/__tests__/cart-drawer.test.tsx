import React, { useEffect } from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { StoreProvider, useStore } from "@/context/StoreContext";
import { CartDrawer } from "@/components/CartDrawer";
import { PRODUCTS } from "@/lib/products";

function TestHarness({ initialProductIndex = 4 }: { initialProductIndex?: number }) {
  const { addToCart } = useStore();

  useEffect(() => {
    const product = PRODUCTS[initialProductIndex];
    addToCart(product, product.variants[0], 1, true);
  }, [addToCart, initialProductIndex]);

  return <CartDrawer />;
}

describe("CartDrawer UI Interactions", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("shows free shipping progress bar and unlocks free shipping when quantity increases", () => {
    // Product index 4 is Merino Felt & Leather Desk Mat ($68)
    render(
      <StoreProvider>
        <TestHarness initialProductIndex={4} />
      </StoreProvider>
    );

    // $150 - $68 = $82.00 remaining
    expect(screen.getByText(/\$82\.00/)).toBeInTheDocument();

    // Increase quantity twice ($68 * 3 = $204 >= $150)
    const increaseBtn = screen.getByLabelText(
      /Increase quantity of Merino Felt & Leather Desk Mat/i
    );
    fireEvent.click(increaseBtn);
    fireEvent.click(increaseBtn);

    expect(screen.getByTestId("qty-vel-mat-01")).toHaveTextContent("3");
    expect(
      screen.getByText(/Unlocked! Your order qualifies for Free Express Shipping/i)
    ).toBeInTheDocument();
  });

  it("validates invalid promo codes and applies WELCOME10 discount", () => {
    render(
      <StoreProvider>
        <TestHarness initialProductIndex={0} />
      </StoreProvider>
    );

    const input = screen.getByPlaceholderText(/Enter code/i);
    const applyBtn = screen.getByRole("button", { name: /^Apply$/i });

    // Try invalid code
    fireEvent.change(input, { target: { value: "BADCODE" } });
    fireEvent.click(applyBtn);
    expect(screen.getByText(/not recognized/i)).toBeInTheDocument();

    // Apply valid WELCOME10 code
    fireEvent.change(input, { target: { value: "WELCOME10" } });
    fireEvent.click(applyBtn);

    expect(screen.getByText(/Promo \(WELCOME10\)/i)).toBeInTheDocument();
  });

  it("allows 1-click cross-sell add from inside the cart drawer", () => {
    render(
      <StoreProvider>
        <TestHarness initialProductIndex={0} />
      </StoreProvider>
    );

    expect(screen.getByText(/Complete Your Desk/i)).toBeInTheDocument();

    const addButtons = screen.getAllByRole("button", { name: /^Add$/i });
    expect(addButtons.length).toBeGreaterThan(0);

    // Click first cross-sell item
    fireEvent.click(addButtons[0]);

    // Total cart item count badge in header should now reflect 2 items
    expect(screen.getByText("2")).toBeInTheDocument();
  });
});
