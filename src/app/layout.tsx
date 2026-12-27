import type { Metadata } from "next";
import React from "react";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { WishlistDrawer } from "@/components/WishlistDrawer";

export const metadata: Metadata = {
  title: {
    default: "Veloce Studio — Precision Desk Architecture & Creator Gear",
    template: "%s | Veloce Studio",
  },
  description:
    "Curated mechanical keyboards, CRI 97+ monitor lighting, American walnut desk shelves, and studio audio engineered for focused creative work.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-studio-50 text-studio-900 font-sans">
        <StoreProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <WishlistDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
