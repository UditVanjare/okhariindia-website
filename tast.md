# Task Breakdown & Execution Roadmap — OKHARIINDIA

**Project:** OKHARIINDIA D2C Storefront, B2B Brand Site & Admin Panel  
**Stack:** MERN (MongoDB, Express.js, React + Vite, Node.js — JavaScript)  
**Companion Docs:** `PRD.md`, `TRD.md`, `design.md`, `architecture.md`, `Rules.md`, `memory.md`

> **How to use this file:** Check off tasks as they are completed (`[x]`) and mirror milestone completions in `memory.md`. Follow all guardrails in `Rules.md` (integer paise, atomic MongoDB transactions, `httpOnly` cookie auth, Zod validation).

---

## Phase 0: Project Setup & Client Prerequisites

- [x] **T0.1 — Monorepo & Tooling Setup**
  * Initialized `okhariindia-web/client` (React + Vite) and `okhariindia-web/server` (Node + Express).
  * Configured Tailwind, PostCSS, Google Fonts, and `.env.example` / `.env` files.
- [x] **T0.2 — Database & Storage Architecture**
  * Configured Mongoose with support for MongoDB Atlas, local replica sets, and seamless dev memory fallback.
  * Seeded realistic catalogue data, admin, and test orders.
- [x] **T0.3 — Client Blockers Tracking (`TODO(client)`)**
  * Handled through dynamic `SiteSettings` and clean defaults.

---

## Milestone 1: Backend Foundation, Auth & Catalog API (`server/`)

- [x] **T1.1 — Express App & Security Middleware**
  * Created `server/src/app.js`, `server/src/server.js`, and `config/env.js`.
  * Wired `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`, `/api/v1/health`, `asyncHandler`, `AppError`, and centralized `errorHandler`.
- [x] **T1.2 — Mongoose Data Models & Indexes**
  * Created schemas: `User`, `Category`, `Product` (embedded `variants[]` with `price` & `mrp` in integer paise), `Order` (denormalized item snapshots), `Enquiry` (unified polymorphic `type`), `Recipe`, `SiteSettings` (singleton), and `Counter`.
- [x] **T1.3 — Request Validation Layer**
  * Set up Zod validation middleware (`middlewares/validate.js`) that strips unknown fields.
  * Wrote request schemas for Auth, Products, Categories, Orders, Enquiries, Recipes, and SiteSettings.
- [x] **T1.4 — Authentication & Role Authorization**
  * Implemented `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, and `GET /api/v1/auth/me`.
  * Hashed passwords with `bcryptjs`, issued JWTs in `httpOnly` cookies, implemented `requireAuth` and `requireAdmin`.
- [x] **T1.5 — Public Catalog APIs**
  * `GET /api/v1/categories` (active categories sorted by display order).
  * `GET /api/v1/products` (filters: category, q, price range, weight, veg, in-stock; sort; pagination).
  * `GET /api/v1/products/:slug` (single product detail + related products).
- [x] **T1.6 — Public SiteSettings & Seed Script**
  * `GET /api/v1/settings/public` returning announcement bar, hero content, free-shipping threshold (`99900` paise), delivery charge (`4000` paise), and FSSAI license.
  * Wrote `server/src/scripts/seed.js` with rich realistic spices, makhana, teas, wellness, and cardamom products.

---

## Milestone 2: Frontend Foundation & Admin Panel Core (`client/`)

- [x] **T2.1 — Vite, Tailwind Design Tokens & Fonts**
  * Configured `tailwind.config.js` with brand colors (`brand-forest`, `brand-cream`, `brand-gold`, variant accents).
  * Loaded Google Fonts (`Playfair Display`, `Montserrat`, `Noto Serif Devanagari`, `Allura`) in `client/index.html`.
  * Added `formatCurrency(paise)` utility for clean `₹` rendering.
- [x] **T2.2 — Routing, Data Fetching & Auth Context**
  * Configured React Router, TanStack Query (`QueryClientProvider`), `react-helmet-async`, and Axios instance.
  * Implemented `AuthContext` hydrating session via `GET /api/v1/auth/me`, plus `<ProtectedRoute />` and `<AdminRoute />`.
- [x] **T2.3 — Lazy-Loaded Admin Layout Shell (`/admin/*`)**
  * Set up `React.lazy()` code splitting for all `/admin/*` routes.
  * Built utilitarian Admin Shell (`#F4F5F7` canvas, `#1B3B2B` sidebar, `Montserrat` typography) with responsive navigation.
- [x] **T2.4 — Image Upload Pipeline**
  * Backend: `POST /api/v1/admin/upload` with multer (memory storage, <= 5MB, image whitelist).
  * Frontend: Reusable image uploader integration in product form.
- [x] **T2.5 — Admin Dashboard**
  * Backend: `GET /api/v1/admin/dashboard` returning sales revenue, order counts, pending enquiries, recent orders, and low-stock variants (`stock <= 10`).
  * Frontend: KPI cards, Recent Orders table, and Low-Stock Alert widget.
- [x] **T2.6 — Admin Categories & Products CRUD**
  * Backend: Full `/api/v1/admin/categories` and `/api/v1/admin/products` CRUD routes behind `requireAuth` + `requireAdmin`.
  * Frontend: Searchable product table, Category manager, and Product Create/Edit form with dynamic `variants[]` repeater (`weight`, `sku`, `price`, `mrp`, `stock`), nutrition table, and features.
- [x] **T2.7 — Admin Site Settings Editor**
  * Backend: `PUT /api/v1/admin/settings`.
  * Frontend: Settings form to update announcement bar, hero copy, free-shipping threshold, and delivery fee.

---

## Milestone 3: Storefront — Discovery & Product Pages

- [x] **T3.1 — Storefront Shell & Shared Components**
  * Built Announcement Bar (driven by `SiteSettings`), sticky Navbar (logo, Shop dropdown, search modal trigger, account menu, cart badge, mobile drawer), and Footer (brand story, FSSAI notice, policies, contact).
  * Built shared UI primitives: Buttons, Skeletons, Toasts, Veg Icon badge, and `ProductCard` (with quick weight pills & Add to Cart).
- [x] **T3.2 — Home Page (`/`)**
  * Built all homepage bands per `design.md`: Hero (with Hindi tagline), Trust Strip, Category Tiles, Signature Products, "Why OKHARIINDIA", Founder Story teaser (`Allura` signature), Gifting & Partner banners, Recipes preview, curated community gallery, and Quick Enquiry form.
- [x] **T3.3 — Category / Shop Page (`/shop`, `/category/:slug`)**
  * Built desktop sticky filter sidebar and mobile slide-over filter drawer (category, price range, weight, veg/non-veg, in-stock).
  * Implemented sort dropdown, URL query-param synced filters, responsive product grid, loading skeletons, empty state, and pagination.
- [x] **T3.4 — Product Detail Page (`/product/:slug`)**
  * Built image gallery with thumbnails, weight variant selector (`30g`–`1kg` dynamically updating price/MRP/stock), quantity stepper, and `Add to Cart` / `Buy Now` actions.
  * Implemented tabbed info section: Description, Ingredients, Nutrition Facts table, How to Use, Storage.
  * Added `"You May Also Like"` cross-sell product row.

---

## Milestone 4: Cart, Checkout & Razorpay Payments

- [x] **T4.1 — Cart State, Drawer & Cart Page**
  * Implemented `CartContext` (`productId`, `variantId`, `quantity`) with `localStorage` persistence.
  * Built slide-over Cart Drawer and `/cart` page with quantity steppers, item removal, and dynamic Free Shipping Progress Bar (`₹999` threshold).
- [x] **T4.2 — Backend Order Creation & Atomic Stock Reservation**
  * Implemented `POST /api/v1/orders/checkout`: fetched live `Product.variants` & `SiteSettings`, recalculated subtotal/shipping/total in paise (ignoring client prices), atomically decremented stock, and created `Order` snapshot.
  * Online payments return Razorpay Order; COD finalizes order as `placed`.
- [x] **T4.3 — Razorpay Verification & Payment Finality**
  * Implemented `POST /api/v1/orders/verify` (HMAC-SHA256 verification → mark `paid`).
- [x] **T4.4 — 3-Step Checkout UI (`/checkout`)**
  * Step 1: Shipping Address form (with saved address selector for logged-in users) + persistent Order Summary card.
  * Step 2: Payment method selection (Razorpay UPI/Cards/Net Banking + Cash on Delivery option).
  * Step 3: Order Confirmation screen with Order ID, itemized bill summary, and cart clearing.
- [x] **T4.5 — Transactional Email Notifications**
  * Built `emailService.js` sending order confirmation emails and new-order alerts.

---

## Milestone 5: Customer Accounts & Admin Order Management

- [x] **T5.1 — Customer Auth & Account Area**
  * Built `/login` and `/register` pages with validation and demo quick-fill helpers.
  * Built `/account` (profile details, saved shipping addresses CRUD) and `/account/orders` (order history list with tracking numbers).
- [x] **T5.2 — Admin Orders Manager & Printable Invoice**
  * Backend: `GET /api/v1/admin/orders` (filter by status/search), `GET /api/v1/admin/orders/:id`, and `PATCH /api/v1/admin/orders/:id/status`.
  * Frontend: Orders table with status filter tabs, order detail drawer (address, Razorpay IDs, status updater, courier AWB tracking), and clean `@media print` GST invoice layout.

---

## Milestone 6: Brand Pages, B2B Enquiries, Recipes & Deployment

- [x] **T6.1 — Brand & B2B Pages**
  * Built `/our-story`, `/founder`, `/gifting` (Corporate & Festive Gifting), `/partner` (Distributor, Wholesale, Retailer), and `/contact` pages.
- [x] **T6.2 — Unified Enquiry API & Admin Inbox**
  * Backend: Rate-limited `POST /api/v1/enquiries` and Admin endpoints (`GET /api/v1/admin/enquiries`, `PATCH /api/v1/admin/enquiries/:id`).
  * Frontend: Admin Enquiries Inbox tabbed by type (`All`, `Contact`, `Gifting`, `Partner`) with status updates (`new`, `contacted`, `closed`).
- [x] **T6.3 — Recipes Section & Admin Recipes CRUD**
  * Backend: Public `GET /api/v1/recipes`, `GET /api/v1/recipes/:slug`, and Admin `/api/v1/admin/recipes` CRUD.
  * Frontend: Storefront `/recipes` and `/recipes/:slug` (English/Hindi titles, ingredients with linked product cards, steps) + Admin Recipes manager.
- [x] **T6.4 — SEO, Accessibility & Verification Pass**
  * Added `react-helmet-async` titles, meta descriptions, and Open Graph tags.
  * Validated production build (`vite build` in `client/` succeeded in 1.87s with 0 errors).
