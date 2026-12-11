# Project Rules & Engineering Guardrails — OKHARIINDIA

**Project:** OKHARIINDIA D2C Storefront, B2B Brand Site & Admin Panel  
**Stack:** MERN (MongoDB, Express.js, React + Vite, Node.js — JavaScript)  
**Source of Truth Docs:** `PRD.md`, `TRD.md`, `design.md`, `architecture.md`

These rules are mandatory for all code written in this repository—whether by a human developer or an AI coding assistant.

---

## 1. Tech Stack & Scope Non-Negotiables

1. **JavaScript Only:** Do **not** introduce TypeScript (`.ts`/`.tsx`), Next.js, or SSR frameworks. The frontend is **React (Vite) + JavaScript (`.jsx`/`.js`)**; the backend is **Node.js + Express (JavaScript)**.
2. **Approved Core Libraries Only:** Do not add heavy new dependencies (like Redux, MUI, Chakra, Prisma, or Stripe) without explicit approval. Stick to:
   * **Client:** `react`, `react-router-dom`, `@tanstack/react-query`, `tailwindcss`, `axios`, `react-helmet-async`, `lucide-react` (or similar lightweight icons).
   * **Server:** `express`, `mongoose`, `zod` (or `joi`), `jsonwebtoken`, `bcryptjs`, `razorpay`, `cloudinary`, `multer`, `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`, `nodemailer` / `resend`.
3. **Phase 1 Scope Discipline:** Build Phase 1 features first (Storefront, Auth, Cart/Checkout with Razorpay, Admin CRUD, Enquiries, Static Pages). Do **not** build Phase 2 features (Shiprocket automation, Coupons, Product Reviews, live Instagram Graph API) unless explicitly requested.

---

## 2. E-Commerce & Financial Integrity Rules (CRITICAL)

Violating any rule in this section is considered a critical bug:

1. **Integer Currency (Paise) Everywhere in Backend & DB:**
   * Store and calculate all prices, MRPs, shipping fees, and totals as **positive integers in paise** (e.g., `₹149.00` → `14900`).
   * Never store floating-point rupee values in MongoDB.
   * Format paise to `₹` strings strictly in the frontend display layer (`client/src/utils/formatCurrency.js`).
2. **Never Trust Client Prices or Totals:**
   * Checkout endpoints (`POST /api/v1/orders/checkout`) must accept only `{ items: [{ productId, variantId, quantity }], shippingAddress, paymentMethod }`.
   * The server must fetch live `Product.variants` and `SiteSettings` from MongoDB to calculate subtotal, shipping fee, and grand total.
3. **Atomic Stock Decrement Inside Transactions:**
   * Always decrement variant stock inside a MongoDB transaction (`session.startTransaction()`) using a conditional filter (`variants: { $elemMatch: { _id: variantId, stock: { $gte: qty } } }`) and `$inc`.
   * Never use read-then-write (`product.stock -= qty; await product.save()`) for checkout stock updates.
4. **Verified Payment Finality:**
   * Never mark an order `paid` based on a frontend Razorpay success callback alone.
   * An order transitions to `payment.status = 'paid'` **only** after server-side HMAC-SHA256 signature verification (`POST /api/v1/orders/verify`) or a verified Razorpay webhook (`POST /api/v1/webhooks/razorpay`).
   * Webhook handlers must be **idempotent** (check if already `paid` before mutating).
5. **Immutable Order Snapshots:**
   * When creating an `Order`, copy `name`, `weight`, `sku`, `unitPricePaise`, and `image` into the order's `items` array. Never rely on `.populate('items.product')` to display historical order totals or invoices.

---

## 3. Security & Auth Rules

1. **JWT in `httpOnly` Cookies Only:**
   * Never return JWTs in JSON bodies to be saved in `localStorage` or `sessionStorage`.
   * Set cookies with `httpOnly: true`, `sameSite: 'lax'` (or `'none'` only when cross-site HTTPS is strictly required), and `secure: process.env.NODE_ENV === 'production'`.
2. **Backend-Enforced Admin Authorization:**
   * Every route under `/api/v1/admin/*` must pass through both `requireAuth` and `requireAdmin` (`req.user.role === 'admin'`) middleware.
   * Hiding UI links in React is a UX convenience, never a security boundary.
3. **Validate Every Input:**
   * Because this project uses JavaScript (no TypeScript), every `POST`, `PUT`, and `PATCH` endpoint **must** run through a Zod/Joi validation middleware that strips unknown keys.
4. **No Raw Secrets or Sensitive Leaks:**
   * Never hardcode API keys, Razorpay secrets, Cloudinary credentials, or MongoDB URIs. Load all config from `server/src/config/env.js` and fail fast on startup if required env vars are missing.
   * Never return `passwordHash` or raw stack traces in production API responses.
5. **Strict File Uploads:**
   * `multer` must enforce file size limits (`<= 5MB`) and an explicit image MIME whitelist (`image/jpeg`, `image/png`, `image/webp`). Delete old Cloudinary assets by `publicId` when images are removed or replaced.

---

## 4. Backend Coding Conventions (`server/`)

1. **Strict Layer Separation:**
   * **Routes:** Map HTTP verbs/paths to middlewares and controllers only. No logic.
   * **Controllers:** Parse validated `req` data, call a service, send HTTP response. No direct Mongoose queries for complex workflows.
   * **Services:** Contain all business logic (checkout math, transactions, Razorpay calls, email dispatch).
   * **Models:** Define Mongoose schemas, indexes, and schema-level hooks only.
2. **Consistent API Response Envelope:**
   * Success: `{ success: true, data: ..., meta?: { page, limit, total } }`
   * Error: `{ success: false, message: "Human-readable error", code?: "ERROR_CODE" }`
3. **Error Handling:**
   * Wrap async controllers in `asyncHandler` and throw custom `AppError(message, statusCode)` instances.
   * Let the centralized `errorHandler` middleware format Mongoose, Zod/Joi, and Multer errors.
4. **API Versioning:** Prefix all endpoints with `/api/v1/`.

---

## 5. Frontend & UI Rules (`client/`)

1. **Design System Compliance (`design.md`):**
   * Use the configured Tailwind design tokens (`brand-forest`, `brand-cream`, `brand-gold`, etc.)—never scatter arbitrary raw hex codes across JSX files.
   * Storefront uses `Playfair Display` (headings), `Montserrat` (body/UI), `Noto Serif Devanagari` (Hindi with generous `leading-relaxed`), and `Allura` (founder signature only).
   * Admin Panel (`/admin/*`) uses `Montserrat` exclusively on clean `#F4F5F7` / `#FFFFFF` surfaces for readability.
2. **State Partitioning:**
   * Use **TanStack Query** (`useQuery`, `useMutation`) for all server data. Do not fetch API data inside `useEffect` + `useState`.
   * Use **React Context** only for `AuthContext` and `CartContext`.
3. **Admin Code Splitting:**
   * All `/admin/*` pages must be lazy-loaded via `React.lazy()` so storefront shoppers do not download admin bundle code.
4. **UX & Performance Defaults:**
   * Use skeleton loaders matching component geometry instead of blank screens.
   * Always include `react-helmet-async` titles and meta descriptions on storefront pages.
   * Serve Cloudinary images with `f_auto,q_auto` transformations and explicit `alt` attributes.
   * Maintain WCAG AA contrast ($\ge 4.5:1$); never place light gold text on cream backgrounds.
   * Always display the Indian FSSAI Veg icon on food product cards and PDPs.

---

## 6. Database, Environment & Git Rules

1. **MongoDB Replica Set Required:** Local development must connect to a MongoDB Atlas dev cluster or a local single-node replica set (`rs0`) so transactions work identically to production.
2. **Keep `.env.example` in Sync:** Whenever a new environment variable is added to `client/` or `server/`, document its key (without real values) in `.env.example`. Never commit `.env`.
3. **No Silent Placeholder Shipping:** Client-dependent values (FSSAI license number, final wordmark, packaged water D2C vs B2B behavior, exact hex codes) must be clearly marked with `TODO(client):` comments or driven via `SiteSettings` until confirmed.
4. **Small, Focused Changes:** Build and verify one vertical slice at a time (e.g., Auth → Product CRUD → Storefront Catalog → Checkout → Admin Orders) rather than generating untested boilerplate across the entire repo.
5. **Clean Commits:** Use clear prefixes (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`) and ensure the app builds (`npm run build` in `client/`) and starts cleanly before committing.