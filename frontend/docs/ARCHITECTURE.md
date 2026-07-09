# Architecture

This document covers the "why" behind TechNest's structure — state management choices, data flow, routing, theming, and known gaps. For setup and running the project, see the [README](../README.md). For shipping it, see [DEPLOYMENT.md](../DEPLOYMENT.md).

## Stack at a glance

React 18 + TypeScript, built with Vite, styled with Tailwind CSS + shadcn/ui primitives, animated with Framer Motion. Routing is React Router v6 with lazy-loaded route components. Server state (products, orders, etc.) is TanStack Query; client/UI state (cart, wishlist, auth, theme) is Zustand with `persist` middleware to `localStorage`.

## Folder layout and the reasoning behind it

- **`src/pages/`** — one file per route, organized into `auth/`, `customer/`, `admin/` subfolders mirroring the URL structure (`/auth/*`, `/account/*`, `/admin/*`).
- **`src/features/<domain>/components/`** — components that are meaningful only within one feature area (e.g. `features/checkout/components/PaymentSelector.tsx`). If a component is reused across features, it belongs in `src/components/shared/` instead.
- **`src/components/ui/`** — shadcn/ui primitives (Button, Dialog, Select, etc.), kept separate from `shared/` because they're generic design-system atoms, not domain components.
- **`src/data/`** — the mock data layer. Every mock array (`products`, `categories`, `orders`, `users`, ...) is a plain TypeScript module, plus a `mock*Api` object per domain that simulates network latency (`await sleep(...)`) and mirrors what a real REST API's shape would look like (pagination envelopes, filters, etc.).
- **`src/services/api/`** — Axios-based service functions that are meant to be the single integration point between the app and a real backend. See [Backend Integration Status](#backend-integration-status) below — this layer currently exists but isn't wired up.
- **`src/store/`** — four Zustand stores: `authStore`, `cartStore`, `wishlistStore`, `themeStore`. Each is `persist`-backed so state survives a refresh.
- **`src/hooks/`** — TanStack Query wrappers (`useProducts`, `useOrders`, `useAuth`, ...) plus a few standalone utility hooks (`useDebounce`, `useSEO`, `useRecentlyViewed`).

## Data flow: mock data → hooks → components

```
src/data/*.ts (raw arrays)
   │
   ├─ src/data/index.ts exposes mock*Api objects (getAll, getBySlug, login, ...)
   │
   ▼
src/hooks/use*.ts wraps each mock*Api call in a TanStack Query useQuery/useMutation
   │
   ▼
Page/feature components call the hook, get { data, isLoading, error, refetch }
```

Every list-fetching hook returns the same shape, so components follow the same pattern: render a skeleton while `isLoading`, an `ErrorState` (with retry) when `error` is set, and the real content otherwise. This is enforced consistently across the home page sections, product listing, and customer dashboard as of the Module 11 production-polish pass — earlier revisions had a few sections that fetched data but never rendered their `error` state, which has been fixed.

## Derived/computed state: single source of truth

`cartStore.ts` computes subtotal/discount/shipping/tax/total from the raw `items` array via one `computeTotals()` function, memoized by reference-identity of its inputs (see the comment in that file). Earlier revisions had `CartSummary` and `CheckoutSummary` independently re-implementing this same math inline, which had drifted from the canonical calculation (notably: not accounting for a selected variant's own `compareAtPrice`, and hardcoding the tax rate instead of importing the constant). The lesson embedded in the code now: **any total/price calculation should go through `computeTotals`, `TAX_RATE`, `COD_SURCHARGE`, etc. — never re-derive it inline.**

## Routing and route guards

`src/routes/index.tsx` defines the full route tree. Two guard components gate access:
- **`PrivateRoute`** — redirects unauthenticated users to `/auth/login`, passing the attempted destination via React Router's `state={{ from: location }}`. `LoginPage`/`RegisterPage` read `location.state.from` and forward it through mutation state so a successful login/register returns the user to where they were headed, rather than always landing on the homepage.
- **`AdminRoute`** — additionally requires `role === "admin" | "superadmin"`, using the same `state.from` pattern.

Two routes — `/categories/:slug` and `/brands/:slug` — both render `ProductsPage`, which resolves the route param against the real category/brand data and applies it as a filter (rather than `ProductsPage` needing separate category/brand-specific implementations).

## Theming

`themeStore.ts` supports `light` / `dark` / `system`. The `system` option attaches a `matchMedia` change listener once, at `initializeTheme()` (called from `App.tsx` on mount) — the listener itself checks `theme === "system"` at the time of each OS-level change event, so it stays correct even if the user switches *to* "system" later via Settings, not just if the app happened to start in that mode.

## SEO in a client-side-rendered SPA

There's no SSR/SSG here, so search engines only see what JS produces after execution (Googlebot does execute JS, but this is still a real constraint for other crawlers/social-media unfurlers). Within that constraint:
- `useSEO()` (`src/hooks/useSEO.ts`) sets `document.title`, meta description, canonical link, and Open Graph/Twitter tags per route, resetting `robots: index,follow` on every navigation so a previous page's `noIndex` doesn't leak into the next one (the meta tag persists across client-side route changes since there's no full page reload).
- Every route calls `useSEO`/`usePageTitle`. Private pages (`/account/*`, `/admin/*`, `/auth/*`, `/checkout`, `/order-success`) pass `noIndex: true`.
- `public/sitemap.xml` and `public/robots.txt` cover the static + product/category/brand URLs.
- `index.html` still carries the *default* static meta tags, used only until `useSEO` runs on first paint (and as the fallback for crawlers that don't execute JS at all).

## Backend Integration Status

This is worth calling out explicitly because it's the most likely source of confusion for anyone extending the app: **`src/services/api/*.service.ts` exists, is reasonably complete, and correctly branches on `env.USE_MOCK_DATA` — but nothing calls it.** Every hook in `src/hooks/` imports `mock*Api` from `@/data` directly, bypassing the service layer entirely. The `VITE_USE_MOCK_DATA` env var and the entire Axios interceptor stack (auth token injection, 401 refresh flow, error toasts) are fully implemented but currently dead code from the app's perspective.

To close this gap: update each hook (e.g. `useProducts.ts`) to import from `@/services/api/products.service` instead of `@/data`, then the mock/real toggle will work as documented.

## Known gaps (intentionally not fixed, out of scope for prior work)

- `AboutPage`, `ContactPage`, `CategoriesPage`, `BrandsPage` are `PagePlaceholder` stubs — routed and linked from the nav, but not built out.
- Admin topbar search and notification-bell icons are decorative only (no backing feature).
