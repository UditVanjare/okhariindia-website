# TRD: OKHARIINDIA E-commerce Website
 
| | |
|---|---|
| **Related document** | PRD.md |
| **Document status** | Draft v0.1 |
| **Stack** | MongoDB, Express, React (Vite), Node.js, Tailwind CSS (JavaScript, no TypeScript, no Next.js) |
 
This document describes *how* the system in the PRD will be built: architecture, data design, APIs, security, payments, deployment and engineering conventions.
 
---
 
## 1. System architecture
 
```
                        ┌────────────────────────┐
   Browser (customer)   │  React SPA (Vite)      │   Vercel / Netlify
   Browser (admin)  ───▶│  storefront + /admin   │   www.domain.com
                        └───────────┬────────────┘
                                    │ HTTPS, JSON, httpOnly cookie
                        ┌───────────▼────────────┐
                        │  Express API (Node)    │   Render / Railway
                        │  api.domain.com        │
                        └─┬──────┬──────┬──────┬─┘
                          │      │      │      │
                  ┌───────▼┐ ┌───▼───┐ ┌▼─────┐ ┌▼────────┐
                  │MongoDB │ │Cloud- │ │Razor-│ │ Email   │
                  │ Atlas  │ │inary  │ │pay   │ │(Resend) │
                  └────────┘ └───────┘ └──────┘ └─────────┘
```
 
- **Single API, two clients.** The storefront and the admin panel are one React app and call the same Express API. Admin routes are separated by URL prefix (`/api/admin/*`) and role middleware.
- **Same-site hosting.** Serve the app at `domain.com` and the API at `api.domain.com`. Both are the same *site*, so cookies can use `SameSite=Lax` and CSRF risk stays low. Avoid unrelated domains for the two halves.
- **Stateless API.** No server sessions; the JWT cookie identifies the user. Any API instance can handle any request.
## 2. Technology choices
 
| Layer | Choice | Notes |
|---|---|---|
| Runtime | Node.js (current LTS) | ES modules (`"type": "module"`) |
| API framework | Express | Router per resource, central error handler |
| Database | MongoDB Atlas + Mongoose | Replica set, so multi-document transactions are available |
| Validation | Zod | Request body/query validation on the server; shared form schemas on the client where useful |
| Auth | JWT in httpOnly cookie, bcrypt | Role-based (`customer`, `admin`) |
| Payments | Razorpay (Orders API + Checkout.js + webhooks) | Test mode in dev |
| Media | Cloudinary + multer (memory storage) | Upload through the API, store `public_id` and `url` |
| Email | Resend or Nodemailer (SMTP) | Order, enquiry and password-reset emails |
| Frontend | React + Vite, React Router | Lazy-loaded admin routes |
| Styling | Tailwind CSS | Brand tokens in `tailwind.config.js` |
| Server state | TanStack React Query | Caching, retries, optimistic updates in admin |
| Client state | Zustand (cart, auth snapshot) with `persist` | Cart survives refresh |
| Forms | React Hook Form + Zod resolver | |
| HTTP client | Axios (`withCredentials: true`) | Single instance with interceptors |
| SEO | react-helmet-async | Plus sitemap and prerender plan, see §11 |
| Tooling | ESLint, Prettier, Husky + lint-staged | JSDoc comments for function contracts, since there is no TypeScript |
| Testing | Vitest + React Testing Library (client); Jest/Vitest + Supertest + mongodb-memory-server (server) | |
| CI | GitHub Actions | Lint and test on every pull request |
 
## 3. Repository layout
 
```
okhariindia/
├── client/
│   ├── src/
│   │   ├── api/            axios instance + per-resource API functions
│   │   ├── components/     ui/ (Button, Input, Modal...), layout/, product/, cart/, forms/
│   │   ├── features/       cart/, auth/, checkout/, admin/ (each with hooks, pages, components)
│   │   ├── hooks/
│   │   ├── pages/          Home, Category, ProductDetail, Cart, Checkout, Account, static pages
│   │   ├── routes/         router config, ProtectedRoute, AdminRoute
│   │   ├── store/          zustand stores
│   │   ├── utils/          formatPrice, validators, constants
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
└── server/
    ├── src/
    │   ├── config/         env.js, db.js, cloudinary.js, razorpay.js
    │   ├── models/         User, Category, Product, Order, Enquiry, Settings, Counter, ...
    │   ├── routes/         auth, products, categories, orders, payments, enquiries, admin/*
    │   ├── controllers/
    │   ├── services/       orderService, paymentService, emailService, stockService
    │   ├── middleware/     auth, requireAdmin, validate, errorHandler, rateLimit, upload
    │   ├── validators/     zod schemas
    │   ├── utils/          ApiError, asyncHandler, slugify, orderNumber
    │   ├── jobs/           cancelStalePendingOrders
    │   ├── app.js          express app (no listen, for tests)
    │   └── server.js       connects DB and listens
    └── tests/
```
 
Keep controllers thin (parse request, call a service, send response). Put business rules (pricing, stock, payment) in `services/` so they are testable without HTTP.
 
## 4. Data design
 
### 4.1 Conventions
- Timestamps on every schema (`timestamps: true`).
- Money stored as **integers in paise** (₹79 → `7900`) to avoid floating-point errors. Format only in the UI.
- Slugs are lowercase, unique, generated from the name and never changed silently once published.
- Orders store **snapshots** of product name, variant, price and image, so later catalogue edits never rewrite history.
### 4.2 Schemas (fields)
 
**User**
```js
{ name, email (unique, lowercase), phone, passwordHash, role: 'customer'|'admin',
  addresses: [{ label, name, phone, line1, line2, city, state, pincode, isDefault }],
  resetTokenHash, resetTokenExpires, isActive }
```
 
**Category**
```js
{ name, slug (unique), description, image: {url, publicId}, sortOrder, isActive }
```
 
**Product**
```js
{ name, slug (unique), category: ObjectId, shortDescription, description,
  ingredients, nutrition: [{ label, value }], howToUse, storage,
  features: [String], suitableFor: [String], isVeg: Boolean,
  images: [{ url, publicId, alt }],
  variants: [{ sku (unique), label, weightGrams, price, mrp, stock, isActive }],
  isFeatured, status: 'draft'|'published'|'archived',
  seo: { title, description },
  ratingAvg, ratingCount }
```
Indexes: `slug` unique, `{ category: 1, status: 1 }`, `{ isFeatured: 1 }`, text index on `name`, `shortDescription`, `tags`. `variants.sku` is unique via a unique multikey index.
 
**Order**
```js
{ orderNumber (unique), user: ObjectId|null,
  customer: { name, email, phone },
  items: [{ product, sku, name, variantLabel, image, price, qty }],
  shippingAddress: { name, phone, line1, line2, city, state, pincode },
  subtotal, deliveryCharge, codFee, discount, total,
  payment: { method: 'razorpay'|'cod', status: 'pending'|'paid'|'failed'|'refunded',
             razorpayOrderId, razorpayPaymentId, paidAt },
  status: 'pending_payment'|'placed'|'packed'|'shipped'|'delivered'|'cancelled'|'refunded',
  tracking: { courier, number, url }, adminNotes, statusHistory: [{ status, at, by }] }
```
Indexes: `orderNumber` unique, `{ user: 1, createdAt: -1 }`, `{ status: 1, createdAt: -1 }`, `payment.razorpayOrderId`.
 
**Enquiry**
```js
{ type: 'contact'|'gifting'|'distributor'|'wholesale'|'retailer',
  name, mobile, email, company, message, status: 'new'|'contacted'|'closed', notes }
```
 
**Settings** (single document)
```js
{ announcementText, hero: { title, subtitle, image, ctaLabel, ctaLink },
  freeShippingThreshold, deliveryCharge, codEnabled, codFee,
  contact: { phone, whatsapp, email, address }, social: { instagram, facebook, youtube, x },
  fssaiNumber }
```
 
**Counter** (for order numbers): `{ _id: 'order', seq }`, incremented with `findOneAndUpdate` + `$inc`.
 
Phase 2: `Recipe`, `Review`, `Coupon`, `Wishlist`.
 
## 5. API specification
 
### 5.1 Conventions
- Base path `/api`, JSON in and out.
- Success: `{ success: true, data, meta? }`. Failure: `{ success: false, message, errors? }` with the right HTTP status (400 validation, 401 unauthenticated, 403 forbidden, 404, 409 conflict, 422 business rule, 500).
- Pagination: `?page=1&limit=12` → `meta: { page, limit, total, totalPages }`.
- All inputs validated with Zod via a `validate(schema)` middleware; unknown fields are stripped.
- All async handlers wrapped in `asyncHandler`; one global error handler maps `ApiError` and Mongoose/Zod errors to the format above.
### 5.2 Endpoints
 
**Auth**
| Method | Path | Notes |
|---|---|---|
| POST | `/auth/register` | name, email, phone, password |
| POST | `/auth/login` | sets httpOnly cookie |
| POST | `/auth/logout` | clears cookie |
| GET | `/auth/me` | current user |
| POST | `/auth/forgot-password` | always returns 200 (no account enumeration) |
| POST | `/auth/reset-password` | token + new password |
| PATCH | `/users/me`, `/users/me/addresses` | profile, address CRUD |
 
**Catalogue (public)**
| Method | Path | Notes |
|---|---|---|
| GET | `/categories` | active categories |
| GET | `/products` | query: `category`, `q`, `minPrice`, `maxPrice`, `weight`, `veg`, `inStock`, `featured`, `sort`, `page`, `limit` |
| GET | `/products/:slug` | product + related products |
| GET | `/settings/public` | announcement, shipping rules, contact, social, FSSAI |
 
**Cart, orders, payments**
| Method | Path | Notes |
|---|---|---|
| POST | `/cart/validate` | `items[{productId, sku, qty}]` → re-priced lines, stock issues, totals |
| POST | `/orders` | creates order (COD or Razorpay), returns order and, for online, Razorpay order details |
| POST | `/payments/verify` | client sends Razorpay ids + signature |
| POST | `/payments/webhook` | Razorpay → server (raw body) |
| GET | `/orders/mine`, `/orders/:id` | owner only (guests use a signed order-lookup token or email + order number) |
 
**Enquiries**
| Method | Path | Notes |
|---|---|---|
| POST | `/enquiries` | rate-limited, honeypot field |
 
**Admin** (all require `auth` + `requireAdmin`)
| Resource | Endpoints |
|---|---|
| Dashboard | `GET /admin/dashboard` (aggregates: sales by period, orders by status, low stock, recent orders/enquiries) |
| Products | `GET/POST /admin/products`, `GET/PUT/DELETE /admin/products/:id` (DELETE archives if the product appears in orders) |
| Categories | `GET/POST /admin/categories`, `PUT/DELETE /admin/categories/:id` |
| Orders | `GET /admin/orders`, `GET /admin/orders/:id`, `PATCH /admin/orders/:id/status`, `PATCH /admin/orders/:id/tracking` |
| Enquiries | `GET /admin/enquiries`, `PATCH /admin/enquiries/:id` |
| Customers | `GET /admin/customers`, `GET /admin/customers/:id` |
| Settings | `GET/PUT /admin/settings` |
| Upload | `POST /admin/upload` (images: type and size limited), `DELETE /admin/upload/:publicId` |
 
## 6. Authentication and authorisation
 
- **Login** verifies the bcrypt hash and issues a signed JWT (`sub`, `role`, short expiry, e.g. 7 days with sliding re-issue or a short access token plus refresh token if the client wants longer sessions).
- **Cookie flags:** `httpOnly`, `Secure` (production), `SameSite=Lax` (same-site subdomains), `Path=/`. No token in `localStorage`.
- **Middleware:** `auth` verifies the cookie and loads the user; `requireAdmin` checks `role === 'admin'`. Every admin route uses both. The React `AdminRoute` guard is for UX only and is never the security boundary.
- **Admin creation:** seed script creates the first admin from env variables; no public route can create an admin.
- **Passwords:** minimum length 8, bcrypt cost 10 to 12. Reset tokens are random, stored **hashed**, expire in about 30 minutes and are single-use.
- **Rate limits:** stricter on `/auth/*`, `/enquiries` and `/payments/*`.
## 7. Order and payment flow
 
### 7.1 Totals (server-side only)
```
subtotal       = Σ (variant.price × qty)   // from DB, never from the client
deliveryCharge = subtotal >= settings.freeShippingThreshold ? 0 : settings.deliveryCharge
codFee         = method === 'cod' ? settings.codFee : 0
total          = subtotal + deliveryCharge + codFee - discount
```
 
### 7.2 Create order (`POST /orders`)
1. Validate body (items, address, payment method).
2. Load products and variants from the DB; reject unpublished, inactive or missing items.
3. Start a Mongo **transaction**.
4. For each line, decrement stock atomically:
```js
const res = await Product.updateOne(
  { _id: productId, variants: { $elemMatch: { sku, stock: { $gte: qty } } } },
  { $inc: { 'variants.$.stock': -qty } },
  { session }
);
if (res.modifiedCount === 0) throw new ApiError(409, `Insufficient stock for ${sku}`);
```
5. Create the order with a snapshot of items, a generated `orderNumber`, and:
   - **COD:** `status: 'placed'`, `payment.status: 'pending'`.
   - **Razorpay:** `status: 'pending_payment'`; create a Razorpay order (`amount` in paise, `receipt = orderNumber`) and store `razorpayOrderId`.
6. Commit; for COD, send confirmation email.
### 7.3 Online payment confirmation
- **Client callback → `POST /payments/verify`:** compute `HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, KEY_SECRET)` and compare to the supplied signature with a timing-safe comparison. On success set `payment.status = 'paid'`, `status = 'placed'`, store the payment id, send email.
- **Webhook → `POST /payments/webhook`:** mounted with `express.raw({ type: 'application/json' })` **before** the JSON body parser. Verify `x-razorpay-signature` using `HMAC_SHA256(rawBody, WEBHOOK_SECRET)`. Handle `payment.captured` and `payment.failed`. Make handlers **idempotent** (ignore if the order is already paid).
- The webhook is the source of truth; `/verify` gives the user instant feedback. Whichever arrives first completes the order.
### 7.4 Failures and cleanup
- On `payment.failed` or abandoned checkout, orders in `pending_payment` older than about 30 minutes are cancelled by a scheduled job and their stock restored (`$inc` back inside a transaction).
- Admin cancellation of a placed order restores stock and, for paid orders, marks `refunded` after the refund is issued from the Razorpay dashboard (automated refunds are Phase 2).
### 7.5 Order numbers
`OKH-<YYMMDD>-<seq padded to 4>` using the `Counter` collection so numbers are unique and sequential.
 
## 8. Frontend architecture
 
### 8.1 Routing
```
/                         Home
/products?category=...    Listing (filters in query string)
/products/:slug           Product detail
/cart   /checkout   /order/:id/confirmation
/account  /account/orders  /account/addresses     (ProtectedRoute)
/our-story /founder /gift-corporate /partner-with-us /contact /faq /policies/:slug
/admin/*                  Lazy-loaded; AdminRoute guard
```
Admin pages are loaded with `React.lazy` so customers never download admin code.
 
### 8.2 State and data
- **Server data** through React Query with sensible `staleTime` (catalogue about 5 minutes; orders and admin lists short).
- **Cart** in a persisted Zustand store (`{ productId, sku, qty }` only). Prices shown in the cart come from `/cart/validate`, so they are always fresh. On login, merge the guest cart into the account.
- **Auth** state hydrated from `/auth/me` on app start.
- **Checkout** state kept in the checkout feature store; payment handled with Razorpay Checkout.js loaded on demand.
### 8.3 UI system
- Brand tokens in Tailwind config: colours (forest green, cream, gold, charcoal, olive, red, yellow, brown), fonts (Playfair Display, Montserrat, Noto Serif Devanagari, Allura), spacing and radius scale. Use the exact hex values from the client's palette sheet.
- Reusable components: `ProductCard`, `VariantSelector`, `QuantityStepper`, `TrustStrip`, `SectionHeading`, `Breadcrumb`, `FilterSidebar` (drawer on mobile), `OrderSummary`, `EnquiryForm`, `DataTable` (admin, server-side pagination), `ImageUploader`.
- Images use `loading="lazy"`, explicit width/height to prevent layout shift, and Cloudinary transformation URLs (`f_auto,q_auto,w_...`).
- Hindi text uses the Devanagari font with a proper fallback stack.
### 8.4 Forms
React Hook Form + Zod. Indian validations: 10-digit mobile starting 6 to 9, 6-digit PIN code, required state. Errors shown inline and announced for screen readers.
 
## 9. Security requirements
 
| Threat | Control |
|---|---|
| Price tampering | Server computes totals from DB; client prices ignored |
| Overselling | Atomic conditional stock decrement inside a transaction |
| Forged payment success | Signature verification + webhook verification; never trust front-end callback alone |
| Broken admin access | `auth` + `requireAdmin` on every admin route; tests assert 401/403 for each |
| NoSQL injection | `express-mongo-sanitize`, Zod schemas, no raw query objects from the client |
| XSS | React escapes by default; never use `dangerouslySetInnerHTML` with user input; sanitise rich text (e.g. DOMPurify) if the admin uses a rich-text editor |
| CSRF | `SameSite` cookies on same-site domains; additionally require `Content-Type: application/json` and restrict CORS origins |
| Brute force / spam | `express-rate-limit`, honeypot on public forms, optional CAPTCHA if spam appears |
| Header and transport | `helmet`, HTTPS only, HSTS via host |
| Sensitive data | No card data stored (Razorpay hosts payment); secrets only in env; never log tokens, passwords or full payment payloads |
| File uploads | Whitelist image MIME types, size cap (e.g. 5 MB), memory storage then Cloudinary, random filenames |
| Dependency risk | `npm audit` in CI, lockfiles committed, pin versions |
 
## 10. Performance requirements
 
- LCP under 3 s on mid-range mobile over 4G for Home and Product pages.
- Route-level code splitting; admin bundle excluded from the storefront bundle.
- Compress API responses (`compression`), return only needed fields on list endpoints (`select`), and use `lean()` for read queries.
- Cache public catalogue and settings responses for short periods (HTTP cache headers or in-memory with invalidation on admin writes).
- Paginate every list (storefront and admin).
- Optimise images (WebP/AVIF via Cloudinary), keep hero image size controlled, preload critical fonts, and use `font-display: swap`.
## 11. SEO plan (React SPA)
 
- `react-helmet-async` on every page for title, description, canonical and Open Graph tags.
- Clean URLs (`/products/organic-haldi`), `Product` and `BreadcrumbList` JSON-LD on product pages.
- Generate `sitemap.xml` from published products, categories and recipes (server route or build script); add `robots.txt`.
- Client-side rendering can limit crawlers and social previews. Plan for **prerendering** the key public pages (home, categories, products) with a prerender service or a build-time prerender plugin, and verify with Google Search Console after launch. If this proves insufficient, the storefront can be migrated to an SSR framework later without changing the API.
## 12. Configuration and environments
 
| Environment | Purpose |
|---|---|
| `development` | Local; Razorpay **test** keys; local or Atlas dev DB |
| `staging` | Client review; test keys; separate DB and Cloudinary folder |
| `production` | Live keys, production DB, custom domain |
 
**Server env variables**
```
NODE_ENV, PORT, CLIENT_URL
MONGODB_URI
JWT_SECRET, JWT_EXPIRES_IN, COOKIE_DOMAIN
RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
EMAIL_API_KEY (or SMTP_*), EMAIL_FROM, ADMIN_NOTIFY_EMAIL
ADMIN_EMAIL, ADMIN_PASSWORD   (seed script only)
```
**Client env variables** (prefixed `VITE_`; public by design): `VITE_API_URL`, `VITE_RAZORPAY_KEY_ID`, `VITE_SITE_URL`.
 
Validate env on server startup (fail fast if anything is missing). Commit `.env.example`, never `.env`.
 
## 13. Logging, monitoring and backups
 
- **Logging:** structured logs (pino or morgan + winston); log request id, route, status, duration; never log secrets or full payment payloads.
- **Error tracking:** Sentry (or similar) on client and server.
- **Uptime:** external monitor on `/api/health` (checks DB connection).
- **Backups:** MongoDB Atlas automated backups enabled; document the restore procedure.
- **Audit trail:** `statusHistory` on orders records who changed what and when.
## 14. Testing strategy
 
| Level | Scope | Tools |
|---|---|---|
| Unit | Pricing and shipping calculation, order number, validators, utility functions | Vitest/Jest |
| Integration (API) | Auth flow, product filters, order creation, stock decrement, payment verify, webhook idempotency, admin authorisation (401/403) | Supertest + mongodb-memory-server |
| Component | ProductCard, VariantSelector, cart behaviour, checkout form validation | React Testing Library |
| End-to-end (manual or Playwright) | Browse → add to cart → checkout (COD and Razorpay test mode) → admin processes order | Razorpay test cards/UPI |
| Non-functional | Lighthouse (mobile), accessibility checks, cross-browser/device pass | Lighthouse, manual |
 
**Must-pass scenarios before launch**
1. Two simultaneous orders for the last unit: exactly one succeeds.
2. Tampered request price: server charges the DB price.
3. Valid, invalid and replayed Razorpay signatures and webhooks.
4. Non-admin token calling every `/api/admin/*` route is rejected.
5. Abandoned online payment releases stock after the timeout.
6. Free-shipping threshold boundary (₹998, ₹999, ₹1000).
## 15. Deployment and CI/CD
 
- **Frontend:** Vercel or Netlify (build `vite build`, SPA fallback to `index.html`).
- **API:** Render or Railway (Node service, health check at `/api/health`, auto-deploy from `main`).
- **Database:** MongoDB Atlas (IP allow-list or private networking, least-privilege DB user).
- **Domain:** apex/`www` to the frontend, `api.` subdomain to the API, HTTPS everywhere.
- **Branching:** `main` (production), `develop` (staging), feature branches via pull requests.
- **CI (GitHub Actions):** install, lint, test, build for both `client` and `server` on every PR; block merges on failure.
- **Release checklist:** switch Razorpay to live keys, register the live webhook URL, set production env vars, run the seed for admin and settings, verify emails, test a real low-value order, submit the sitemap.
## 16. Engineering conventions
 
- ES modules, `async/await`, no callbacks.
- ESLint (recommended + React hooks rules) and Prettier enforced by pre-commit hooks.
- Because there is no TypeScript: document function inputs/outputs with JSDoc, validate every boundary with Zod, and keep schemas as the single source of truth for shapes.
- Conventional commit messages (`feat:`, `fix:`, `chore:`).
- No business logic in React components that the server must also enforce; the client is for UX, the server is for truth.
- Small, focused pull requests; each feature ships with tests for its business rules.
## 17. Local development setup
 
```bash
# clone and install
git clone <repo> && cd okhariindia
cd server && npm install && cp .env.example .env
cd ../client && npm install && cp .env.example .env
 
# seed (admin user, settings, categories, sample products)
cd ../server && npm run seed
 
# run
cd server && npm run dev      # API on :5000
cd client && npm run dev      # Vite on :5173
```
 
Use Razorpay **test mode** keys locally and expose the webhook with a tunnelling tool when testing webhooks.
 
## 18. Technical risks and decisions to confirm
 
| Item | Risk / decision |
|---|---|
| SPA SEO | Prerender key pages; revisit SSR if search traffic is a major goal |
| Transactions | Require Atlas replica set (default on Atlas); local dev needs a replica set or a single-node replica set config |
| Guest order tracking | Decide between email + order number lookup or a signed link |
| Shipping integration | v1 is manual tracking entry; Shiprocket API integration planned for Phase 2 |
| Invoices / GST | Confirm GST treatment and invoice format with the client before building PDFs |
| Water product | Heavy and regulated; confirm online sale vs B2B before enabling it in the store |
| Image rights | Final product photography and label art must replace concept renders before launch |
 