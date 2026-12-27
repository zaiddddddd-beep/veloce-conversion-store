import React from "react";
import Link from "next/link";
import { ShieldCheck, Truck, RotateCcw } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-studio-200 bg-studio-100/70 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-studio-200">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-studio-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-studio-900">
                Free Express Shipping $150+
              </h3>
              <p className="text-xs text-studio-600 mt-1">
                Carbon-neutral courier dispatch within 24 hours from our Portland
                &amp; Rotterdam studios.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RotateCcw className="w-5 h-5 text-studio-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-studio-900">
                30-Day Desk Trial
              </h3>
              <p className="text-xs text-studio-600 mt-1">
                Test every keyboard, light bar, and desk shelf in your real
                workflow with prepaid returns.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-studio-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-studio-900">
                2-Year Studio Warranty
              </h3>
              <p className="text-xs text-studio-600 mt-1">
                Modular, repairable hardware backed by direct replacement parts
                and dedicated engineering support.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-studio-600">
          <div>
            <span className="font-semibold text-studio-900 tracking-tight">
              VELOCE STUDIO
            </span>{" "}
            — Precision workspace hardware for engineers, designers &amp;
            creators.
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/#catalog" className="hover:text-studio-900">
              Shop All
            </Link>
            <Link href="/checkout" className="hover:text-studio-900">
              Test Checkout
            </Link>
            <span className="font-mono text-studio-500">
              Promos: WELCOME10 · SAVE25 · FREESHIP
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
