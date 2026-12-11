# System Architecture — OKHARIINDIA

**Project:** OKHARIINDIA D2C E-Commerce Storefront, B2B Brand Site & Admin Panel  
**Stack:** MERN (MongoDB, Express.js, React + Vite, Node.js — JavaScript)  
**Version:** 1.0  
**Companion Docs:** `PRD.md`, `TRD.md`, `design.md`

---

## 1. High-Level System Overview

OKHARIINDIA uses a **decoupled client-server architecture** hosted within a single repository (`client/` and `server/`). The React SPA serves both the public storefront and the lazy-loaded `/admin/*` portal, communicating with a stateless RESTful Express API over HTTPS.

```text
+-------------------------------------------------------------------+
|                        CLIENT (Browser)                           |
|   React (Vite) + Tailwind CSS + React Router + TanStack Query     |
|   ├── Storefront Routes (/, /shop, /product/:slug, /checkout)     |
|   └── Admin Portal (Lazy-loaded /admin/* behind AdminGuard)       |
+---------------------------------+---------------------------------+
                                  | HTTPS (JSON + httpOnly Cookies)
                                  v
+-------------------------------------------------------------------+
|                     API SERVER (Node.js / Express)                |
|   Security: Helmet | CORS | Rate Limiter | Mongo-Sanitize         |
|   Pipeline: Routes -> Auth/Role MW -> Zod/Joi -> Controllers      |
|             -> Services (Order, Payment, Inventory, Email)        |
+--------+-----------------+-----------------+-----------------+----+
         |                 |                 |                 |
         v                 v                 v                 v
+----------------+ +---------------+ +---------------+ +--------------+
| MongoDB Atlas  | |   Razorpay    | |  Cloudinary   | | Email Engine |
| (Replica Set)  | |  (Payments &  | | (Product &    | | (Resend /    |
|  ACID Txns     | |   Webhooks)   | |  Recipe CDN)  | |  Nodemailer) |
+----------------+ +---------------+ +---------------+ +--------------+
```

### Core Architectural Pillars
1. **Server as the Single Source of Truth:** Cart totals, shipping fees, and variant prices are always recalculated on the server from MongoDB before creating a payment order. Client-supplied prices are ignored.
2. **Integer Currency (Paise):** All monetary values are stored and calculated as integers in paise (e.g., `₹149.00` = `14900`) to eliminate floating-point rounding bugs.
3. **ACID Inventory Protection:** Stock decrements happen atomically inside MongoDB multi-document transactions (requiring a MongoDB Replica Set) to prevent overselling the last unit.
4. **Verified Payment Finality:** Orders are transitioned to `paid` strictly via server-side Razorpay HMAC-SHA256 signature verification or signed webhook events—never from frontend callbacks alone.

---

## 2. Repository & Directory Structure

A clean two-folder structure keeps solo development simple while maintaining a clear boundary between frontend and backend deployments.

```text
okhariindia/
├── client/                          # React + Vite SPA
│   ├── public/                      # Static assets (favicon, robots.txt)
│   ├── src/
│   │   ├── api/                     # Axios instance & API endpoint modules
│   │   ├── assets/                  # Local brand SVGs, fallback images
│   │   ├── components/
│   │   │   ├── common/              # Buttons, Inputs, Modal, Skeleton, Toast
│   │   │   ├── layout/              # Navbar, Footer, AnnouncementBar, AdminLayout
│   │   │   ├── storefront/          # ProductCard, CartDrawer, FilterSidebar
│   │   │   └── admin/               # DataTable, ImageUploader, VariantRepeater
│   │   ├── context/                 # AuthContext, CartContext
│   │   ├── hooks/                   # Custom React Query hooks (useProducts, useOrders)
│   │   ├── pages/
│   │   │   ├── storefront/          # Home, Category, ProductDetail, Checkout, Recipes, B2B
│   │   │   └── admin/               # Dashboard, Products, Orders, Enquiries, Settings
│   │   ├── routes/                  # AppRoutes, ProtectedRoute, AdminRoute
│   │   ├── utils/                   # formatCurrency (paise -> ₹), validators
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── server/                          # Node.js + Express REST API
    ├── src/
    │   ├── config/                  # db.js, cloudinary.js, razorpay.js, env.js
    │   ├── models/                  # Mongoose schemas (User, Product, Order, etc.)
    │   ├── middlewares/             # auth.js, requireAdmin.js, validate.js, errorHandler.js, upload.js
    │   ├── validators/              # Zod/Joi request schemas per resource
    │   ├── controllers/             # Thin HTTP handlers (req/res mapping)
    │   ├── services/                # Business logic (orderService, paymentService, emailService)
    │   ├── routes/                  # Express routers (/api/v1/...)
    │   ├── utils/                   # AppError, asyncHandler, crypto helpers
    │   ├── app.js                   # Express app setup & middleware pipeline
    │   └── server.js                # Entry point (DB connect + listen)
    └── package.json
```

---

## 3. Frontend Architecture (`client/`)

### 3.1 State Management Strategy
To avoid Redux boilerplate while keeping state predictable, state is strictly partitioned by type:
* **Server State (`@tanstack/react-query`):** Products, categories, site settings, recipes, user orders, and admin tables. Handles caching, background refetching, pagination, and optimistic UI updates.
* **Global Client State (React Context):**
  * `AuthContext`: Hydrates current user session on app boot via `GET /api/v1/auth/me` (reads `httpOnly` cookie).
  * `CartContext`: Manages cart items (`productId`, `variantId`, `quantity`), persists to `localStorage` for guests, and syncs/validates against live product prices at checkout.
* **Local UI State (`useState`):** Modals, filter drawers, active product tabs, and form inputs.

### 3.2 Routing & Code Splitting
* **Public & Customer Routes:** Loaded eagerly or per-route.
* **Admin Panel (`/admin/*`):** Wrapped in `React.lazy()` and `<Suspense>` so storefront shoppers never download admin dashboard code, charts, or rich-text editors.
* **Route Guards:**
  * `<ProtectedRoute />`: Redirects unauthenticated users to `/login` (used for `/account`, `/orders`).
  * `<AdminRoute />`: Verifies `user?.role === 'admin'`; redirects others to `/` (UX guard only—real enforcement is on the backend).

### 3.3 SEO & Metadata (Vite SPA Considerations)
Since the storefront is a client-rendered Vite SPA:
* Use `react-helmet-async` on every page to dynamically set `<title>`, `<meta name="description">`, Open Graph tags, and JSON-LD `Product` schema on Product Detail Pages.
* Generate a static/API-served `sitemap.xml` and `robots.txt` so search engines discover all product, category, and recipe slugs.

---

## 4. Backend Architecture (`server/`)

The backend follows a **Controller → Service → Model** layered pattern so business logic (such as order total calculation and stock locking) stays isolated from HTTP transport concerns.

### 4.1 Request Lifecycle Pipeline
1. **Global Security Middleware:** `helmet()` → `cors({ credentials: true })` → `express-rate-limit` → JSON body parser (with raw body capture specifically on `/api/v1/webhooks/razorpay` for signature verification) → `express-mongo-sanitize`.
2. **Authentication Middleware (`requireAuth`):** Extracts JWT from `req.cookies.accessToken`, verifies signature, and attaches `req.user`.
3. **Authorization Middleware (`requireAdmin`):** Checks `req.user.role === 'admin'`; returns `403 Forbidden` otherwise.
4. **Validation Middleware (`validate(schema)`):** Validates `req.body`, `req.query`, and `req.params` using Zod/Joi before hitting the controller. Strips unknown fields to prevent mass-assignment attacks.
5. **Controller:** Calls the relevant service and returns standardized JSON responses (`{ success: true, data, meta }`).
6. **Centralized Error Handler:** Catches all thrown `AppError` instances, Mongoose validation/duplicate-key errors, and Multer errors, returning consistent `{ success: false, message, code }` payloads without leaking stack traces in production.

---

## 5. Data Architecture & MongoDB Design

### 5.1 Collection Relationships & Modeling Choices
* **`Product` & `variants` (Embedded):** Weight variants (`30g`, `100g`, `200g`, `500g`, `1kg`) are embedded directly inside the `Product` document as an array of subdocuments (`{ _id, weight, sku, pricePaise, mrpPaise, stock }`). This enables single-query product reads and atomic variant stock updates.
* **`Order` (Denormalized Snapshot):** Order line items copy `productId`, `variantId`, `name`, `weight`, `sku`, `unitPricePaise`, and `image` at purchase time. Editing or deleting a product later never corrupts historical invoices.
* **`Enquiry` (Polymorphic Single Collection):** Contact, Corporate Gifting, Distributor, Wholesale, and Retailer forms share one collection differentiated by `type` and `status`, simplifying the Admin Enquiries Inbox.
* **`SiteSettings` (Singleton Document):** A single document holding dynamic storefront config (`announcementText`, `freeShippingThresholdPaise`, `deliveryChargePaise`, `heroContent`) cached in memory or queried with low latency.

### 5.2 Indexing Strategy
* `Product`: Unique index on `slug`; compound index on `{ category: 1, isActive: 1, featured: -1 }`; unique sparse index on `variants.sku`.
* `Order`: Index on `{ user: 1, createdAt: -1 }` (customer order history); index on `{ orderStatus: 1, createdAt: -1 }` (admin queue); unique sparse index on `payment.razorpayOrderId`.
* `User`: Unique index on `email`.
* `Enquiry`: Compound index on `{ type: 1, status: 1, createdAt: -1 }`.

### 5.3 Replica Set Requirement
MongoDB transactions (`session.startTransaction()`) require a **Replica Set**.
* **Production & Staging:** MongoDB Atlas provides a replica set out of the box.
* **Local Development:** Developers must connect to an Atlas Dev Cluster or run MongoDB locally as a single-node replica set (`mongod --replSet rs0`).

---

## 6. Critical System Flows

### 6.1 Authentication Flow (`httpOnly` JWT)
1. User submits credentials to `POST /api/v1/auth/login`.
2. Server verifies password hash via `bcrypt.compare()`.
3. Server signs a JWT containing `{ sub: user._id, role: user.role }` and sets it in an `httpOnly`, `Secure` (prod), `SameSite=Lax` (or `None` if cross-site) cookie.
4. Client never touches or stores the token in `localStorage` (mitigates XSS token theft).

### 6.2 Checkout, Atomic Stock & Razorpay Flow

```text
Client                     Express Server                    MongoDB (Txn)           Razorpay
  |                              |                                 |                     |
  |-- POST /orders/checkout ---->|                                 |                     |
  |   (items, address, method)   |-- Fetch live prices & settings->|                     |
  |                              |-- Recalculate subtotal/shipping |                     |
  |                              |-- Start Transaction ----------->|                     |
  |                              |-- Atomic stock decrement ------>|                     |
  |                              |   (where stock >= qty)          |                     |
  |                              |-- Create Order (PENDING) ------>|                     |
  |                              |-- Commit Transaction ---------->|                     |
  |                              |-- Create Razorpay Order ----------------------------->|
  |                              |<-- razorpayOrderId -----------------------------------|
  |<-- { orderId, rzpOrderId } --|                                 |                     |
  |                              |                                 |                     |
  |-- Open Razorpay Modal -------------------------------------------------------------->|
  |<-- { rzpPaymentId, sig } ------------------------------------------------------------|
  |                              |                                 |                     |
  |-- POST /orders/verify ------>|                                 |                     |
  |                              |-- Verify HMAC-SHA256 signature  |                     |
  |                              |-- Mark Order PAID ------------->|                     |
  |                              |-- Trigger confirmation email    |                     |
  |<-- Order Confirmed ----------|                                 |                     |
```

* **Idempotent Webhook Safety Net (`POST /api/v1/webhooks/razorpay`):** If a user's browser crashes after paying but before calling `/orders/verify`, Razorpay's `payment.captured` webhook still marks the order `paid`. The handler checks `order.payment.status === 'paid'` first to ensure idempotency.
* **Abandoned / Failed Payment Stock Release:** If a `pending` online order is not paid within 30 minutes (or receives a `payment.failed` webhook), a scheduled cleanup job (or webhook handler) marks the order `cancelled` and restores the reserved variant stock atomically.
* **COD Flow:** Skips Razorpay; atomically decrements stock, sets `payment.method = 'cod'`, `payment.status = 'pending'`, and `orderStatus = 'placed'`, then sends confirmation email.

### 6.3 Admin Image Upload Flow
1. Admin selects images in the Product/Recipe form.
2. Client sends `multipart/form-data` to `POST /api/v1/admin/uploads` (protected by `requireAuth` + `requireAdmin`).
3. `multer` (memory storage, strict MIME whitelist: `image/jpeg`, `image/png`, `image/webp`, max `5MB`) validates the file.
4. Server streams the buffer to **Cloudinary** inside an `okhariindia/products` folder and returns `{ url, publicId }`.
5. On product deletion/image removal, the server calls Cloudinary's destroy API using `publicId` to avoid orphaned storage costs.

---

## 7. Security Architecture

| Threat Vector | Mitigation |
| :--- | :--- |
| **Price / Total Tampering** | Server ignores client prices; recalculates totals from DB `Product.variants` and `SiteSettings`. |
| **Privilege Escalation** | Every `/api/v1/admin/*` route enforces `requireAuth` + `requireAdmin` middleware. |
| **XSS Token Theft** | JWT stored strictly in `httpOnly` cookies; `helmet` sets security headers. |
| **NoSQL Injection** | `express-mongo-sanitize` strips `$` and `.` operators; Zod/Joi enforces strict primitive types. |
| **Brute Force / Spam** | Stricter `express-rate-limit` rules on `/auth/login`, `/auth/register`, and `/enquiries`. |
| **Fake Payment Callbacks** | Constant-time HMAC-SHA256 verification on both `/orders/verify` and `/webhooks/razorpay`. |
| **CORS Abuse** | Explicit origin allowlist (`CLIENT_URL`) with `credentials: true`. |

---

## 8. Deployment & Environments

### 8.1 Recommended Hosting Topology
* **Frontend (`client/`):** **Vercel** or **Cloudflare Pages** (global CDN, automatic SPA rewrites to `index.html`, instant preview deploys).
* **Backend (`server/`):** **Render**, **Railway**, or a managed **VPS (Nginx + PM2)** with HTTPS/TLS termination.
* **Database:** **MongoDB Atlas** (Mumbai region `ap-south-1` for low latency to Indian shoppers).
* **Media CDN:** **Cloudinary** (`f_auto,q_auto` transformations).

### 8.2 Cookie & Domain Alignment
To avoid third-party cookie blocking in modern browsers (especially Safari/iOS):
* Host the frontend at `https://okhariindia.com` and the API on a matching parent-domain subdomain `https://api.okhariindia.com`.
* This allows `SameSite=Lax` cookies shared cleanly across the same site.

### 8.3 Observability & Health Checks
* **Health Endpoint:** `GET /api/v1/health` returns server uptime and MongoDB connection state (`200 OK` or `503 Service Unavailable`).
* **Structured Logging:** `pino` or `morgan` (dev) logging request method, path, status, latency, and error stack traces.

---

## 9. Scalability & Phase 2 Evolution

The current architecture is intentionally lean for a fast Phase 1 launch, with clear seams for Phase 2 growth:
1. **Shipping Automation (Shiprocket):** Add a `shippingService.js` triggered when an admin moves an order to `packed`, storing AWB tracking numbers on the `Order` document.
2. **Reviews & Coupons:** Add `Review` (linked to verified delivered orders) and `Coupon` collections; plug coupon discount calculation into `orderService.js` before Razorpay order creation.
3. **Standalone Admin App:** Because `/admin/*` is already isolated in `client/src/pages/admin/` and `/api/v1/admin/*`, it can be extracted into a separate Vite repo (`admin.okhariindia.com`) without touching the backend.
4. **Caching:** Introduce Redis for `SiteSettings` and hot category/product listings once traffic scales.