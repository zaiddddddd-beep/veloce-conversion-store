import React, { Suspense } from "react";
import { StorefrontCatalog } from "@/components/StorefrontCatalog";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-sm text-studio-500">
          Loading Veloce Studio catalog...
        </div>
      }
    >
      <StorefrontCatalog />
    </Suspense>
  );
}
