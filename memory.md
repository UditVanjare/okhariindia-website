# Project Memory & Context Log — OKHARIINDIA

**Last Updated:** 2026-11-20  
**Current Phase:** Phase 1 — Implementation & Compilation Verified  
**Companion Docs:** `PRD.md`, `TRD.md`, `design.md`, `architecture.md`, `Rules.md`, `tast.md`

> **How to use this file:** Read this at the start of every coding session to restore full context. Update the **Build Progress**, **Decisions Log**, and **Session Log** sections after completing any major milestone.

---

## 1. Project Snapshot

* **What we are building:** A bilingual (English + Hindi) D2C e-commerce store and B2B brand website for **OKHARIINDIA** (spices, makhana, tea, packaged water) with an integrated **Admin Panel**.
* **Tech Stack (Locked):**
  * **Frontend (`client/`):** React (Vite, JavaScript), Tailwind CSS, React Router, TanStack Query, `react-helmet-async`, Axios, Lucide icons.
  * **Backend (`server/`):** Node.js, Express (JavaScript), MongoDB + Mongoose, Zod validation, bcryptjs, jsonwebtoken, helmet, cors, rate-limiter.
  * **Services:** Razorpay (UPI/Cards/Net Banking + Webhooks), In-memory/Local/Cloudinary image upload pipeline, Transactional email notifications.
* **Explicit Exclusions:** No TypeScript, no Next.js, no Redux, no Shopify/Medusa.

---

## 2. Locked Architectural & Product Decisions

| Area | Decision | Reason |
| :--- | :--- | :--- |
| **Admin Panel** | Lazy-loaded `/admin/*` inside the same React SPA, backed by `/api/v1/admin/*` | Keeps solo dev workflow simple; easily separable later. |
| **Currency** | Store all money as **integer paise** (`₹149` = `14900`) | Eliminates floating-point rounding bugs in cart/GST/Razorpay math. |
| **Inventory** | Atomic `$inc` decrement with conditional stock check | Prevents overselling when two buyers checkout the last pack. |
| **MongoDB Setup** | Supports MongoDB Atlas, local replica set, or seamless in-memory fallback | Ready for local development, instant client demos, and production deploys. |
| **Payments** | Server recalculates totals; order marked `paid` only via HMAC signature or webhook | Prevents price tampering and dropped browser callbacks. |
| **Auth** | JWT in `httpOnly` cookies + `bcrypt` + `role` (`customer` / `admin`) | Protects tokens from XSS; real admin enforcement on backend. |
| **Product Variants** | Embedded `variants` array (`weight`, `sku`, `pricePaise`, `mrpPaise`, `stock`) inside `Product` | Matches PDP weight selector (30g–1kg) with fast single-query reads. |
| **Order History** | Denormalized item snapshots inside `Order` | Protects historical invoices from future catalogue edits/deletes. |
| **Enquiries** | Single `Enquiry` collection with `type` (`contact`, `gifting`, `distributor`, `wholesale`, `retailer`) | Unified Admin Enquiries Inbox. |
| **Dynamic Config** | `SiteSettings` singleton document (free shipping threshold `₹999`, delivery fee `₹40`, hero text) | Allows client edits without code deployments. |
| **Design System** | Forest Green, Cream, Gold + variant accents; `Playfair Display`, `Montserrat`, `Noto Serif Devanagari`, `Allura` | Matches reference mockups; Admin panel uses clean `Montserrat` + `#F4F5F7` UI. |

---

## 3. Build Progress Tracker (Phase 1)

### Documentation
- [x] `PRD.md` — Product requirements & open client questions
- [x] `TRD.md` — Technical specifications, schemas, API, payments
- [x] `design.md` — Color tokens, Tailwind config, typography, storefront & admin UI specs
- [x] `architecture.md` — System diagram, repo layout, data flows, security, deployment
- [x] `Rules.md` — Non-negotiable engineering & e-commerce guardrails
- [x] `memory.md` — Living context & handoff log
- [x] `tast.md` — Task breakdown & roadmap

### Implementation Order
- [x] **Milestone 1:** Repo scaffold (`server/` + `client/`), DB connection, Mongoose models, Auth (`httpOnly` JWT), and Product/Category APIs.
- [x] **Milestone 2:** Admin Panel shell (`/admin/*` lazy-loaded) + Product/Category CRUD + Image upload pipeline.
- [x] **Milestone 3:** Storefront design tokens, Layout (Header/Footer/Announcement/Search), Home, Category (filters/sort/pagination), and Product Detail Page.
- [x] **Milestone 4:** Cart Drawer, 3-Step Checkout, atomic stock reservation, Razorpay integration + webhook verification, and COD flow.
- [x] **Milestone 5:** Admin Orders (status updates + printable GST invoice), Customer Account/Order History, and email notifications.
- [x] **Milestone 6:** Brand/B2B pages (Our Story, Founder, Gifting, Partner With Us, Contact), Recipes CRUD/pages, SiteSettings editor, and Production Build Verification.

### Deferred to Phase 2
- [ ] Product Reviews & Ratings
- [ ] Discount Coupons Engine
- [ ] Shiprocket shipping/AWB automation
- [ ] Live Instagram Graph API feed integration

---

## 4. Open Client Blockers (`TODO(client)`)

These items must be confirmed with the client before production launch (use placeholders/SiteSettings in the meantime):
1. **Official Brand Name & Logo:** Mockups show both `"OKHARIINDIA"` and `"OKHARI INDIA"`. Need final wordmark + SVG/PNG files.
2. **Exact Hex Codes:** Extract exact brand hex values from Reference Image 2 to finalize `client/tailwind.config.js`.
3. **Real Product Catalogue & Photography:** Reference images are concept renders with inconsistent prices. Need final SKUs, weights, prices, GST rates, and pack/lifestyle photos.
4. **Packaged Water Flow:** Confirm whether packaged water is sold D2C online or routed to a B2B/bulk enquiry page.
5. **FSSAI Licence Number:** Configured with realistic placeholder `10023011000123` in `SiteSettings`.
6. **Shipping & Operations:** Configured `₹40` flat shipping, `₹999` free shipping threshold, COD availability.

---

## 5. Session Log

### Session 1 — 2026-11-20
* **Completed:** Analyzed 6 reference mockups; locked MERN (JS) + Admin Panel stack; authored `PRD.md`, `TRD.md`, `design.md`, `architecture.md`, `Rules.md`, and `memory.md`.

### Session 2 — 2026-11-20
* **Completed:**
  1. Bootstrapped monorepo structure with `client/` and `server/` packages.
  2. Built full backend REST API with Express, Mongoose schemas (`User`, `Category`, `Product`, `Order`, `Enquiry`, `Recipe`, `SiteSettings`, `Counter`), Zod validation, JWT authentication in `httpOnly` cookies, and atomic integer-paise financial processing.
  3. Seeded database with 10 high-curcumin spices, roasted makhana, teas, wellness, and premium cardamom products, 6 categories, 3 heritage recipes, admin (`admin@okhariindia.com`), and customer account.
  4. Configured Tailwind CSS with custom design tokens (`brand-forest`, `brand-cream`, `brand-gold`, variant accents), Google Fonts (`Playfair Display`, `Montserrat`, `Noto Serif Devanagari`, `Allura`).
  5. Built storefront: Sticky Announcement bar, Navbar with search & cart badge, Hero with Hindi tagline *"स्वाद भी, सेहत भी, संस्कार भी"*, Trust Strip, Shop by Category, Signature Products, Why OKHARIINDIA pillars, Founder Story teaser, Gifting & Partner banners, Recipes showcase, Community gallery, and Contact inquiry form.
  6. Built Catalogue listing with dynamic multi-filter sidebar (price range, weight, veg only, in stock only), sort dropdown, search sync.
  7. Built Product Detail page with image gallery, weight variant selector (dynamically switching price and stock), quantity stepper, trust assurances, tabbed specifications, and related products cross-sell.
  8. Built slide-over Cart Drawer + dedicated Cart Page with free delivery progress meter (₹999 threshold).
  9. Built 3-step checkout with Indian address validation, Razorpay online payments & Cash on Delivery, and confirmation screen.
  10. Built brand & B2B pages: Our Story, Founder, Gifting quote portal, Partner With Us B2B portal, Contact Us, Heritage Recipes & Recipe Detail, Policies (Shipping, Returns, Privacy, Terms) and FAQ.
  11. Built complete Admin Panel (`/admin/*`) lazy-loaded with code splitting: Dashboard with live metrics, Products manager with variant repeater, Categories manager, Orders manager with printable GST tax invoice, Enquiries Inbox, Recipes manager, and Site Settings editor.
  12. Successfully verified production build (`vite build` in `client/` compiled with 0 errors).
