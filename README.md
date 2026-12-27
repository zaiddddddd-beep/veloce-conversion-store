# Veloce Studio — Conversion-Engineered E-Commerce Storefront

A production-ready, editorial minimalist e-commerce storefront for **Veloce Studio** (creator & tech desk-gear), engineered around measurable conversion mechanics, Average Order Value (AOV) lift, technical SEO, and zero-CLS static performance.

## Conversion Engineering Highlights

### 1. Average Order Value (AOV) Lift Mechanics
- **Dynamic Free Shipping Progress Bar (`$150` threshold)**: Real-time progress bar inside the slide-over cart drawer calculates exact dollars remaining (`Add $X more for free express shipping!`) and celebrates threshold unlock, nudging single-item buyers to add an accessory.
- **Smart Cross-Sell / Upsell Module ("Complete Your Desk")**: Graph-scored recommendation engine (`getCrossSellProducts`) inspects items currently in the cart, prioritizes complementary hardware pairings (e.g., Sculpted Walnut Wrist Rest + Coiled Aviator Cable for the Forma 75 Keyboard), filters out-of-stock or already-added items, and provides 1-click `+ Add` buttons.
- **Sticky Add-to-Cart Bar**: On product detail pages (`/products/[slug]`), a persistent purchase bar appears after scrolling past the hero fold so mobile and desktop shoppers never hunt for the CTA.

### 2. Real Promo & Coupon Engine
Supports case-insensitive validation, minimum subtotal enforcement, and instant feedback inside both the Cart Drawer and Checkout:
- `WELCOME10` — 10% off entire order
- `SAVE25` — $25 off orders of $150+ (prompts exact amount needed if under threshold)
- `FREESHIP` — Complimentary standard shipping on any order
- `CREATOR15` — 15% off studio bundles of $250+

### 3. Discovery, Filtering & URL State Sync
- Instant keyword search across titles, taglines, descriptions, and tags.
- Category pills, price range bands, minimum star rating filter, in-stock toggle, and multi-mode sorting (`Featured`, `Price Low–High`, `Price High–Low`, `Top Rated`).
- Fully synchronized with URL query parameters (`?category=Keyboards&maxPrice=250&sort=rating-desc`) for shareable filtered links and clean back/forward navigation.

### 4. Technical SEO & Core Web Vitals
- **Product JSON-LD Schema**: Every `/products/[slug]` page injects valid `schema.org/Product` structured data (`Offer`, `AggregateRating`, `Brand`, `SKU`) for Google rich snippets.
- **Zero-CLS Local Vector Product Art**: Bespoke architectural SVG product illustrations dynamically tinted to the selected variant finish—zero external image dependencies, zero broken URLs, instant LCP.
- **Static Export (`output: "export"`)**: Pre-renders all 14 product pages at build time via `generateStaticParams()`.

### 5. Multi-Step Stripe-Style Test Checkout
- 3-step validated flow: Contact & Shipping → Delivery Method → Simulated Stripe Payment with a 1-click **"Fill Test Card 4242"** helper.
- Client-side typed checkout service (`src/lib/checkoutService.ts`) recalculates totals, generates an order confirmation receipt (`VEL-XXXXXX`), persists order history in `localStorage`, and clears the cart.

---

## Tech Stack
- **Framework**: Next.js 15 (App Router, Static Export), React 19
- **Language**: TypeScript (`strict: true`, zero `any`)
- **Styling**: Tailwind CSS v3 + `lucide-react`
- **Testing**: Vitest, React Testing Library, `jsdom`, `@testing-library/jest-dom`

---

## Local Development & Verification

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest unit & UI test suite
npm run build    # Type-check & generate static ./out bundle
```

---

## Deployment

### GitHub Pages (Included Workflow)
This repository includes `.github/workflows/deploy.yml`, which automatically runs tests, builds the static export with `NEXT_PUBLIC_BASE_PATH="/<repo-name>"`, and deploys `./out` to GitHub Pages on every push to `main`.

1. Push this directory to a GitHub repository.
2. In GitHub **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` (or trigger the workflow manually) to publish live.

### Vercel
Deploy directly with `vercel` or by importing the repository in the Vercel dashboard (Vercel automatically serves Next.js static exports with zero configuration).
