<div align="center">

# FOLIO MARKET

**Full-Stack Scandinavian Editorial E-Commerce Storefront**

Built with Next.js 16 (App Router), TypeScript, PostgreSQL 17, Drizzle ORM, Redux Toolkit, TanStack Query, and Motion.

<p>
  <a href="https://folio-market.vercel.app/"><img src="https://img.shields.io/badge/Live_Demo-folio--market.vercel.app-d95d39?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" /></a>
  <a href="https://github.com/tommyullberg/folio-market/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/tommyullberg/folio-market/ci.yml?branch=main&style=for-the-badge&label=CI%20Quality%20Gate" alt="CI Status" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict_100%25-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/PostgreSQL-17-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 17" />
  <img src="https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?style=flat-square&logo=drizzle&logoColor=black" alt="Drizzle ORM" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-2-764ABC?style=flat-square&logo=redux&logoColor=white" alt="Redux Toolkit" />
  <img src="https://img.shields.io/badge/TanStack_Query-5-FF4154?style=flat-square&logo=reactquery&logoColor=white" alt="TanStack Query" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Zod-v4-3E67B1?style=flat-square&logo=zod&logoColor=white" alt="Zod v4" />
  <img src="https://img.shields.io/badge/Motion-12-FFF312?style=flat-square&logo=framer&logoColor=black" alt="Motion" />
  <img src="https://img.shields.io/badge/Vitest-67_Tests-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/Docker-Standalone-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
</p>

</div>

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/home-light.png" />
  <img src="docs/screenshots/home-dark.png" alt="Folio Market storefront hero" width="100%" />
</picture>

## Overview

Folio Market is a production-structured full-stack fashion and lifestyle e-commerce storefront backed by a real PostgreSQL catalog of **2,840 products** and **7,132 customer reviews**. It pairs a Scandinavian editorial visual system (Warm Stone & Charcoal in light mode, Deep Graphite & Terracotta in dark mode) with full-text faceted search, URL-synchronized filters, persistent Redux Toolkit cart/wishlist state, transactional checkout, and GPU-accelerated Motion interactions.

### Storefront Preview

<table>
  <tr>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/catalog-filters-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/catalog-filters-light.png" />
        <img src="docs/screenshots/catalog-filters-dark.png" alt="Faceted Catalog and Filters" width="100%" />
      </picture>
      <p align="center"><sub><strong>Faceted Catalog &amp; Search</strong> &mdash; Sticky filter sidebar, URL-synced facets, color swatches, and grid/list views</sub></p>
    </td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/product-detail-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/product-detail-light.png" />
        <img src="docs/screenshots/product-detail-dark.png" alt="Product Detail Page" width="100%" />
      </picture>
      <p align="center"><sub><strong>Product Detail Page</strong> &mdash; Studio framing, size selector, persistent accordions, and verified reviews</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/cart-drawer-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/cart-drawer-light.png" />
        <img src="docs/screenshots/cart-drawer-dark.png" alt="Slide-Over Shopping Cart Drawer" width="100%" />
      </picture>
      <p align="center"><sub><strong>Slide-Over Cart Drawer</strong> &mdash; Free-shipping progress bar, stock-capped quantities, and promo codes</sub></p>
    </td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/checkout-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/checkout-light.png" />
        <img src="docs/screenshots/checkout-dark.png" alt="Zod-Validated Checkout Flow" width="100%" />
      </picture>
      <p align="center"><sub><strong>Transactional Checkout</strong> &mdash; React Hook Form + Zod validation writing to PostgreSQL <code>orders</code></sub></p>
    </td>
  </tr>
</table>

### Key Highlights

- **Hierarchical Storefront & Advanced Search**: Dedicated `/shop/[gender]/[category]/[type]` routes plus `/search` supporting multi-word AND queries, `"exact phrases"`, `-exclusions`, `wild*` word-boundary matching, SQL relevance ranking, and live taxonomy `"Did you mean"` suggestions.
- **URL-Synchronized Facets**: Bookmarkable filter state via `nuqs` (brand, color swatch, size, season, occasion, price range, rating, stock/sale/new toggles, sort, view, and pagination) with live facet counts from PostgreSQL.
- **Persistent State & Quick Actions**: Redux Toolkit slices (`cart`, `wishlist`, `ui`) with Zod-validated `localStorage` persistence, SSR-safe hydration skeletons, cross-size stock limit enforcement, quick `Add to Cart` directly on product cards, and themed Sonner toasts with `Undo`.
- **Fluid Motion & Onboarding**: Global `MotionConfig reducedMotion="user"`, scroll-reveal sections and cards, curved quadratic Bézier fly-to-cart ghost transfers, spring cart badge animations, and an interactive home-page First Visit Guide.
- **Zero-FOUC Theme System**: System-aware light/dark/system theme switcher with an inline `<head>` bootstrap script and `<meta name="color-scheme" content="light dark">`.

---

<details>
<summary><strong>Full Light &amp; Dark Theme Gallery (10 Screenshots)</strong></summary>

<br />

<table>
  <thead>
    <tr>
      <th>Dark Mode</th>
      <th>Light Mode (Warm Stone &amp; Charcoal)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><img src="docs/screenshots/home-dark.png" alt="Home Dark Mode" width="100%" /></td>
      <td><img src="docs/screenshots/home-light.png" alt="Home Light Mode" width="100%" /></td>
    </tr>
    <tr>
      <td><img src="docs/screenshots/catalog-filters-dark.png" alt="Catalog Dark Mode" width="100%" /></td>
      <td><img src="docs/screenshots/catalog-filters-light.png" alt="Catalog Light Mode" width="100%" /></td>
    </tr>
    <tr>
      <td><img src="docs/screenshots/product-detail-dark.png" alt="Product Detail Dark Mode" width="100%" /></td>
      <td><img src="docs/screenshots/product-detail-light.png" alt="Product Detail Light Mode" width="100%" /></td>
    </tr>
    <tr>
      <td><img src="docs/screenshots/cart-drawer-dark.png" alt="Cart Drawer Dark Mode" width="100%" /></td>
      <td><img src="docs/screenshots/cart-drawer-light.png" alt="Cart Drawer Light Mode" width="100%" /></td>
    </tr>
    <tr>
      <td><img src="docs/screenshots/checkout-dark.png" alt="Checkout Dark Mode" width="100%" /></td>
      <td><img src="docs/screenshots/checkout-light.png" alt="Checkout Light Mode" width="100%" /></td>
    </tr>
  </tbody>
</table>

</details>

<details>
<summary><strong>Architecture &amp; Project Structure</strong></summary>

<br />

```text
folio-market/
├── .github/workflows/ci.yml     # CI Quality Gate (lint, tsc, type-coverage, tests, build)
├── docs/screenshots/            # Light & Dark mode showcase captures
├── scripts/seed-catalog.ts      # Deterministic CSV -> PostgreSQL importer (2,840 products)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health/          # GET /api/health (DB connectivity & product count)
│   │   │   ├── orders/          # POST /api/orders (transactional checkout + privacy cap)
│   │   │   ├── products/        # GET /api/products & GET /api/products/[id]
│   │   │   └── taxonomy/        # GET /api/taxonomy (live department/category/type tree)
│   │   ├── cart/                # Full Shopping Cart page
│   │   ├── checkout/            # 4-section Zod-validated Checkout + Order Confirmation
│   │   ├── product/[id]/        # Product Detail Page (gallery, sizes, accordions, reviews)
│   │   ├── search/              # Dedicated faceted search route
│   │   ├── shop/                # Dynamic /shop/[gender]/[category]/[type] routes
│   │   └── wishlist/            # Saved items page
│   ├── components/
│   │   ├── cart/                # Drawer, item rows, free-shipping bar, promo box, skeletons
│   │   ├── catalog/             # ProductCard, ProductGrid, toolbar, pagination, view toggle
│   │   ├── checkout/            # CheckoutForm, CheckoutOrderSummary, OrderConfirmationView
│   │   ├── filters/             # Sticky filter sidebar, swatches, active chips, mobile sheet
│   │   ├── home/                # HeroSection, SeasonBadgeSwitcher, FirstVisitGuide, strips
│   │   ├── layout/              # SiteHeader, FolioLogo, HeaderSearchForm, SiteFooter, MobileNav
│   │   ├── motion/              # RevealSection, RevealCard, FlyToCartProvider (Portal)
│   │   ├── product/             # ProductGallery, ProductAccordion, ProductReviews, PDP
│   │   ├── providers/           # MotionProvider, ReduxProvider, QueryProvider, AppToaster
│   │   ├── theme/               # ThemeProvider, ThemeToggle, synchronous no-FOUC script
│   │   └── ui/                  # CVA-driven primitives (Button, Badge, Select, Tooltip, etc.)
│   ├── db/                      # Drizzle ORM schema (4 tables, 13 indexes incl. GIN) & pool
│   ├── hooks/                   # useShopActions, useCatalog, usePersistedBoolean
│   ├── lib/                     # Search parser, cart pricing, image loader, order privacy, season
│   ├── store/                   # Redux Toolkit store, cart/wishlist/ui slices, Zod persistence
│   └── tests/                   # 17 Vitest + RTL + MSW test suites (67 tests)
├── Dockerfile                   # 4-stage Node 22 Alpine standalone production image
├── docker-compose.yml           # Local Postgres 17 + optional `prod` web profile
└── RUNBOOK.md                   # Operations, deployment, seeding, and troubleshooting guide
```

**Image Delivery Optimization**: Product photography uses a custom Next.js `loader` (`src/lib/image-url.ts`) targeting Myntra's CDN directly with constrained `imageSizes`/`deviceSizes` and `mix-blend-multiply` studio framing, avoiding double compression through `/_next/image`.

</details>

<details>
<summary><strong>Demo Privacy, Self-Healing Stock &amp; Interactive Easter Eggs</strong></summary>

<br />

Because Folio Market runs as a live public portfolio storefront backed by a real PostgreSQL database, several safeguards are built directly into the order pipeline (`src/app/api/orders/route.ts` and `src/lib/order-privacy.ts`):

- **PII Anonymization Before Persistence**: Customer email, first/last name, street address, and postal code are masked before being written to the `orders` table (e.g. `el***@example.com`, `E***`, `Vas***`, `11***`), while the HTTP `201` response still renders the full receipt for the visitor's active session.
- **Rolling 5-Order Retention Cap**: Each checkout transaction automatically prunes any orders older than the 5 most recent (`MAX_RETAINED_DEMO_ORDERS = 5`), preventing unbounded database growth while keeping `order_items` clean via `ON DELETE CASCADE`.
- **Self-Healing Inventory**: When older demo orders roll off the 5-order retention window, their purchased quantities are atomically restored to `products.stock_count` (capped at each item's deterministic baseline). If a visitor purchases the final unit of an item, stock immediately replenishes back to its deterministic baseline (`deriveRatingAndStock`) so subsequent visitors never encounter an exhausted demo catalog.
- **Promo Codes for Testing**: Try `FOLIO10` (10% off), `WELCOME10` (10% off), or `WINTER15` (15% off) in the cart drawer, `/cart`, or `/checkout`.
- **Seasonal Preview Easter Egg**: Hold **Ctrl + Double-Click** (or **Cmd + Double-Click** on macOS) on the top Hero season badge (e.g. `AW26 / Winter Edit`) to cycle live between `Winter`, `Spring`, `Summer`, and `Autumn` editorials and seasonal product selections.

</details>

<details>
<summary><strong>Local Setup &amp; Database Seeding</strong></summary>

<br />

### Prerequisites

- Node.js 22+
- Docker Desktop (for local PostgreSQL 17)

### Quick Start

```bash
# 1. Clone and install dependencies
git clone https://github.com/tommyullberg/folio-market.git
cd folio-market
npm install

# 2. Configure local environment
cp .env.example .env

# 3. Start PostgreSQL 17 (mapped to localhost:5433 to avoid local 5432 conflicts)
docker compose up -d

# 4. Push Drizzle schema and seed catalog
# (Place Kaggle Fashion Product Images styles.csv & images.csv in ./data/)
npm run db:push
npm run db:seed

# 5. Start Next.js Turbopack dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and verify [http://localhost:3000/api/health](http://localhost:3000/api/health).

</details>

<details>
<summary><strong>Quality Gates, Testing &amp; Commit Standards</strong></summary>

<br />

Every push and pull request runs the full CI Quality Gate in `.github/workflows/ci.yml`:

| Command | Purpose |
| --- | --- |
| `npm run lint` | Oxlint (`--type-aware --deny-warnings`) with zero warnings allowed |
| `npm run check` | Strict TypeScript type-checking (`tsc --noEmit`) |
| `npm run type-coverage` | Enforces >= 99% type coverage (currently **100.00%**) |
| `npm run test:once` | 67 Vitest + React Testing Library + MSW unit & integration tests |
| `npm run build` | Next.js standalone production build verification |
| `npm run quality` | Runs all five checks sequentially |

Local commits are validated via Husky + `commitlint` against Conventional Commits.

</details>

<details>
<summary><strong>Docker Production &amp; Deployment</strong></summary>

<br />

Run the full containerized production stack (Next.js standalone + PostgreSQL 17) locally:

```bash
docker compose --profile prod up --build
```

The live demo is deployed on **Vercel** (Next.js App Router) connected to **Neon Serverless Postgres** (Frankfurt, `eu-central-1`). For detailed operational procedures, database re-seeding, and troubleshooting, see [RUNBOOK.md](RUNBOOK.md).

</details>

---

<p align="center">
  Crafted by <a href="https://github.com/tommyullberg">Tommy Ullberg</a> &middot; <a href="https://linkedin.com/in/tommy-ullberg">LinkedIn</a>
</p>
