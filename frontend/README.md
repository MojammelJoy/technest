<div align="center">

# ⚡ TechNest Electronics

### A production-ready full-stack e-commerce frontend for a premium electronics marketplace.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=flat-square&logo=vite)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

[Live Demo](https://technest.vercel.app) · [Deployment Guide](./DEPLOYMENT.md) · [Architecture](./docs/ARCHITECTURE.md)

</div>

---

## 📖 Overview

TechNest is a production-quality e-commerce frontend built with React 18, TypeScript, and Vite. It demonstrates best practices in modern frontend development including:

- **Feature-based architecture** with clean separation of concerns
- **Full authentication flow** with JWT, token refresh, and role-based access
- **Rich UI** powered by shadcn/ui, Tailwind CSS, and Framer Motion
- **Real-time state management** with Zustand and TanStack Query
- **Admin dashboard** with Recharts analytics and full CRUD
- **Per-route SEO** (dynamic titles/meta/OG tags), a global error safety net, and accessible modals/forms
- **API-ready architecture** — see [Backend Integration](#-backend-integration) below for current status

---

## ✨ Features

### Customer

| Feature | Status |
|---------|--------|
| Home page with hero carousel, flash sale, featured products | ✅ |
| Product listing with URL-synced filters + sort + search | ✅ |
| Product detail with zoom gallery, variant picker, specs | ✅ |
| Shopping cart with coupon codes and shipping options | ✅ |
| 3-step checkout with form validation | ✅ |
| Order confirmation page | ✅ |
| Customer dashboard (orders, wishlist, profile, addresses) | ✅ |
| Authentication (login, register, forgot/reset password) | ✅ |
| Wishlist with persist to localStorage | ✅ |
| Recently viewed products | ✅ |
| Dark / light / system theme (reactive to OS changes) | ✅ |

### Admin

| Feature | Status |
|---------|--------|
| Admin dashboard with Recharts analytics | ✅ |
| Product management — full CRUD (add/edit/view/delete), search, filter, bulk ops | ✅ |
| Order management with inline status advancement + detail view | ✅ |
| Customer management (search, filter, sort) | ✅ |
| Category management with live add/edit/delete | ✅ |
| Analytics page (revenue, orders, category, traffic) | ✅ |
| Admin-only route protection | ✅ |

### Static pages

| Page | Status |
|------|--------|
| About / Contact / Categories / Brands index | 🔲 Placeholder — not yet built out |

---

## 🛠 Tech Stack

| Category | Library |
|---|---|
| Framework | React 18 + TypeScript |
| Build Tool | Vite 5 |
| Styling | Tailwind CSS 3 + shadcn/ui |
| Animation | Framer Motion |
| State Management | Zustand (persist) |
| Data Fetching | TanStack Query v5 |
| HTTP Client | Axios |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Notifications | Sonner |
| Icons | Lucide React |
| Routing | React Router DOM v6 |

---

## 📁 Folder Structure

```
technest/
├── public/                     # Static assets, favicon, robots.txt, sitemap.xml
├── docs/
│   └── ARCHITECTURE.md         # Deeper technical documentation
├── src/
│   ├── app/                    # App-level: ErrorBoundary, ScrollToTop, PagePlaceholder, etc.
│   ├── assets/                 # Images, fonts
│   ├── components/
│   │   ├── auth/               # Auth-specific: PasswordStrength, AuthBrandPanel
│   │   ├── layout/              # Navbar, Footer, Sidebars
│   │   ├── shared/              # ProductCard, StarRating, PriceDisplay, etc.
│   │   └── ui/                  # shadcn/ui primitives
│   ├── config/
│   │   ├── env.ts              # Typed env variable access
│   │   └── site.ts             # Site metadata (name, URLs, social)
│   ├── constants/              # Routes, API endpoints, query keys, coupons
│   ├── data/                    # Mock data layer + mock API
│   ├── features/
│   │   ├── admin/               # Admin dashboard charts + tables
│   │   ├── cart/                 # Cart item, coupon, summary components
│   │   ├── checkout/             # Checkout summary + payment selector
│   │   ├── dashboard/            # Customer dashboard shared components
│   │   ├── home/                 # Home page sections (Hero, FlashSale, etc.)
│   │   ├── product/               # Product detail components (Gallery, Actions)
│   │   └── products/              # Products listing components (Filters, QuickView)
│   ├── hooks/                   # Custom hooks (useAuth, useSEO, useDebounce, etc.)
│   ├── layouts/                  # PublicLayout, AuthLayout, DashboardLayout, AdminLayout
│   ├── lib/
│   │   ├── queryClient.ts       # TanStack Query client config
│   │   ├── utils.ts              # formatCurrency, cn, getInitials, etc.
│   │   └── validators.ts         # Zod schemas for all forms
│   ├── pages/
│   │   ├── admin/                # Admin pages (Dashboard, Products, Orders, etc.)
│   │   ├── auth/                  # Auth pages (Login, Register, ForgotPassword)
│   │   └── customer/              # Customer pages (Profile, Orders, Wishlist, etc.)
│   ├── routes/                   # React Router config with lazy loading + guards
│   ├── services/                 # Axios service layer (scaffolded, see note below)
│   ├── store/                    # Zustand stores (auth, cart, wishlist, theme)
│   ├── styles/
│   │   └── globals.css           # Tailwind imports + CSS variables (light/dark)
│   └── types/                     # TypeScript types and interfaces
├── .env.example                 # Environment variable template
├── vercel.json                  # Vercel deployment config
├── vite.config.ts               # Vite + build optimization (chunked vendor bundles)
├── tailwind.config.ts            # Tailwind theme (Electric Indigo brand)
└── tsconfig.json                 # TypeScript config with path aliases
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/technest.git
cd technest

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Customer | `demo@technest.com` | `demo1234` |
| Admin | `admin@technest.com` | `admin1234` |

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env.local`:

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `https://api.technest.com/v1` | Backend API URL |
| `VITE_APP_URL` | `http://localhost:5173` | Public app URL |
| `VITE_USE_MOCK_DATA` | `true` | Intended to select mock vs. real API — see [Backend Integration](#-backend-integration) |
| `VITE_GA_TRACKING_ID` | _(empty)_ | Google Analytics 4 Measurement ID |
| `VITE_FEATURE_REVIEWS` | `true` | Toggle reviews feature |
| `VITE_FEATURE_WISHLIST` | `true` | Toggle wishlist feature |
| `VITE_FEATURE_COMPARE` | `false` | Toggle compare feature |

---

## 📜 Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server (hot reload) |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run `tsc --noEmit` |

---

## 🏗 Build

```bash
npm run build
```

Outputs optimised assets to `dist/`. Chunks are split by vendor — see [`vite.config.ts`](./vite.config.ts) for the full manual-chunk map (React runtime, router, state, query, motion, charts, forms, HTTP, utils, and UI primitives are each cached separately so a route change doesn't re-download shared code).

---

## 🌐 Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full guide (Vercel, Netlify, manual/static hosting, environment checklist, and a pre-launch punch list).

Quick version:

```bash
npm i -g vercel
vercel --prod
```

---

## 🔌 Backend Integration

**Current status: not wired up.** The data layer is abstracted behind service interfaces in `src/services/api/*.service.ts`, and those services already contain the `VITE_USE_MOCK_DATA` branch to call either the mock layer or a real API. However, **the hooks that pages actually use (`src/hooks/useAuth.ts`, `useProducts.ts`, `useOrders.ts`, etc.) currently call the mock data layer in `src/data/` directly**, bypassing the service layer entirely. This means toggling `VITE_USE_MOCK_DATA=false` today has no effect anywhere in the app.

To actually connect a real backend:

1. Update each hook in `src/hooks/` to call its corresponding service in `src/services/api/` instead of importing `mock*Api` from `@/data` directly.
2. Set `VITE_USE_MOCK_DATA=false` and `VITE_API_BASE_URL` to your API's base URL in `.env.local`.
3. Ensure your API's response shapes match the type contracts in `src/types/`.

The Axios instance in `src/services/axiosInstance.ts` already handles, and is ready to use once step 1 is done:

- ✅ JWT token injection on every request
- ✅ Automatic token refresh on 401
- ✅ Toast notifications on network failures, 403, and 5xx errors
- ✅ Request queuing during token refresh

See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md#backend-integration-status) for more detail on why this gap exists and how to close it.

---

## 🗺 Roadmap

| Feature | Status |
|---|---|
| Wire hooks to the service layer (enable real backend) | 🔲 Next |
| Real payment processing (Stripe) | 🔲 |
| About / Contact / Categories / Brands index pages | 🔲 |
| Product comparison | 🔲 |
| Live chat support | 🔲 |
| Product reviews + upload | 🔲 |
| Order tracking real-time | 🔲 |
| Push notifications | 🔲 |
| Internationalisation (i18n) | 🔲 |
| Mobile app (React Native) | 🔲 |

---

## 📸 Screenshots

| Page | Preview |
|------|---------|
| Home | _(add screenshot)_ |
| Products | _(add screenshot)_ |
| Product Detail | _(add screenshot)_ |
| Cart & Checkout | _(add screenshot)_ |
| Customer Dashboard | _(add screenshot)_ |
| Admin Dashboard | _(add screenshot)_ |

---

## 📄 License

MIT © TechNest — free to use for commercial and personal projects.
