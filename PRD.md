# PRD: OKHARIINDIA E-commerce Website
 
| | |
|---|---|
| **Client** | OKHARIINDIA (Pure · Natural · Traditional) |
| **Document status** | Draft v0.1 |
| **Stack** | MERN (MongoDB, Express, React, Node), Tailwind CSS |
| **Source material** | Client reference mockups (home, listing, product, cart, checkout, mobile) and brand/packaging boards |
 
---
 
## 1. Overview
 
OKHARIINDIA is an Indian natural-foods brand selling spices, makhana (fox nuts), tea and chai, wellness products (e.g. moringa), premium ingredients (e.g. green cardamom) and packaged drinking water. The brand positions itself on purity, no added preservatives and tradition, with the tagline *"स्वाद भी, सेहत भी, संस्कार भी"* and *"From Nature To Your Home"*.
 
This project delivers:
 
1. **A direct-to-consumer online store** where customers browse, pay and receive products.
2. **A brand website** covering story, founder, recipes and social content.
3. **A B2B enquiry channel** for gifting and corporate orders, distributors, wholesalers and retailers.
4. **An admin panel** so the client can manage the catalogue, orders, enquiries and site content without developer help.
## 2. Goals and non-goals
 
### Goals
- Let customers discover products and complete a purchase in as few steps as possible, on mobile first.
- Communicate brand trust: 100% natural, no added preservatives, pure and safe, better nutrition, sustainably sourced.
- Capture B2B leads (gifting, wholesale, distribution) through structured enquiry forms.
- Give the client full control over products, prices, stock, orders and site content.
- Support Indian payment habits: UPI, cards, net banking and COD.
### Non-goals (v1)
- Native mobile apps.
- Multi-vendor marketplace features.
- Multi-currency or international shipping.
- Subscription products and loyalty points.
- Automated courier booking (manual shipping status updates in v1).
### Success metrics
| Metric | Target (to be confirmed with client) |
|---|---|
| Mobile checkout completion rate | Tracked from launch; baseline after 30 days |
| Page load (LCP) on 4G mobile | Under 3 s on home and product pages |
| Order-to-admin-visibility time | Immediate (order and payment status visible in admin) |
| B2B enquiries captured | All form submissions stored and notified by email |
 
## 3. Users
 
| User | Needs |
|---|---|
| **Home customer** | Find spices, makhana, tea quickly; compare weights and prices; trust the quality; pay easily (UPI/COD); track orders |
| **Gift / corporate buyer** | See premium packaging and gift boxes; request a quote for festivals, weddings, corporate events |
| **Business partner** (distributor, retailer, hotel, restaurant, cafe) | Learn about the brand; submit wholesale or distributor enquiries |
| **Admin (owner/staff)** | Add and edit products and variants, manage stock, process orders, read enquiries, update banners and recipes |
 
## 4. Scope and phasing
 
### Phase 1: MVP (P0)
- Storefront: Home, Category listing, Product detail, Cart, Checkout, Order confirmation
- Customer accounts: register, login, address book, order history
- Razorpay payments (UPI, cards, net banking) and COD
- Static and brand pages: Our Story, Founder, Contact, policies, FAQ
- Enquiry forms: Contact, Gift & Corporate quote, Partner With Us
- Admin panel: dashboard, products, categories, orders, enquiries, site settings
- Email notifications (order confirmation, enquiry received)
- SEO basics, responsive design, deployment
### Phase 2 (P1)
- Recipes and Stories section with admin management
- Product reviews and ratings
- Coupons and discount codes
- Wishlist
- Instagram feed block ("Life With OKHARIINDIA")
- Order invoice PDF
- Shiprocket (or similar) integration for shipping and tracking
- Language toggle (English / Hindi)
### Later (P2)
- Wholesale price lists and B2B login
- Abandoned cart emails
- Analytics dashboard improvements, product bundles, pincode serviceability checks
## 5. Information architecture
 
```
Home
├── Our Products (dropdown)
│   ├── Spices
│   ├── Makhana
│   ├── Wellness
│   ├── Tea & Chai
│   ├── Premium
│   └── Water
│       └── Product detail
├── Our Story
├── Founder
├── Gift & Corporate
├── Partner With Us
├── Recipes (Phase 2)
├── Contact
├── Search
├── Account (login, orders, addresses)
├── Cart
├── Checkout (Shipping → Payment → Confirmation)
└── Policies: Shipping, Returns, Privacy, Terms & Conditions, FAQ
 
Admin (/admin, role-protected)
├── Dashboard
├── Products
├── Categories
├── Orders
├── Customers
├── Enquiries
├── Recipes (Phase 2)
└── Site settings
```
 
## 6. Functional requirements
 
Priority: **P0** = must have for launch, **P1** = phase 2, **P2** = later.
 
### 6.1 Global layout
| ID | Requirement | Priority |
|---|---|---|
| G-1 | Announcement bar with message (e.g. "Free shipping on orders above ₹999") and social icons; text editable from admin | P0 |
| G-2 | Header: logo, nav (Home, Our Products dropdown, Our Story, Founder, Gift & Corporate, Partner With Us, Recipes, Contact), search, account, cart with item count, "Shop Now" button | P0 |
| G-3 | Footer: quick links, customer care (Shipping, Returns, Privacy, T&C, FAQ), business links (Wholesale, Distributor, Corporate Gifting), contact details, social links, FSSAI licence number | P0 |
| G-4 | Mobile navigation (hamburger menu), sticky header, tap-friendly cart | P0 |
| G-5 | Brand tagline and trust icons reusable as components | P0 |
 
### 6.2 Home page
| ID | Requirement | Priority |
|---|---|---|
| H-1 | Hero with brand image, Hindi and English tagline, CTAs "Explore Products" and "Our Story"; content editable from admin | P0 |
| H-2 | Trust strip: 100% Natural Ingredients, No Added Preservatives, Pure & Safe, Better Nutrition, Sustainably Sourced | P0 |
| H-3 | Product range tiles linking to the six categories | P0 |
| H-4 | "Our Signature Products" grid driven by a *featured* flag, with price, weight and Add to Cart | P0 |
| H-5 | "Why OKHARIINDIA" band with six brand pillars and Hindi quote | P0 |
| H-6 | Our Story and Founder section (founder photo and quote) | P0 |
| H-7 | Promo banners: Premium Packaging, Gift & Corporate, Partner With Us | P0 |
| H-8 | Lead capture / "Let's Connect" form: name, mobile, enquiry type, message | P0 |
| H-9 | Recipes and Stories teaser and Instagram gallery | P1 |
 
### 6.3 Category / product listing
| ID | Requirement | Priority |
|---|---|---|
| L-1 | Category banner with breadcrumb | P0 |
| L-2 | Product grid with image, name, short description, price (starting from lowest variant), rating (P1), Add to Cart | P0 |
| L-3 | Filters: sub-category (e.g. Haldi, Mirchi, Dhaniya, Jeera, Garam Masala, Sabji Masala, Chhole Masala, Kitchen King, Chaat Masala), price range, weight, veg/non-veg, availability (in stock / out of stock) | P0 |
| L-4 | Sort: popularity, price low-high, price high-low, newest | P0 |
| L-5 | Pagination (or load more), grid/list toggle | P0 / P1 |
| L-6 | Filters and sort stored in the URL query string so pages are shareable | P0 |
 
### 6.4 Product detail
| ID | Requirement | Priority |
|---|---|---|
| D-1 | Image gallery with thumbnails and zoom | P0 |
| D-2 | Title, sub-title, price, MRP and discount, rating summary (P1) | P0 |
| D-3 | Variant selector (weights such as 100g, 200g, 500g, 1kg; flavours for makhana such as Classic, Masala, Peri Peri, Cheese, Tandoori); price and stock update per variant | P0 |
| D-4 | Quantity stepper, **Add to Cart** and **Buy Now** | P0 |
| D-5 | Trust icons (100% Natural, No Added Preservatives, Pure & Safe, Sustainably Sourced) | P0 |
| D-6 | Tabs: Description, Ingredients, Nutrition, How to Use, Storage; plus key features, suitable-for list | P0 |
| D-7 | "You May Also Like" related products | P0 |
| D-8 | Out-of-stock state that disables purchase | P0 |
| D-9 | Reviews list and submission form | P1 |
| D-10 | Structured data (Product schema) and unique meta tags per product | P0 |
 
### 6.5 Search
| ID | Requirement | Priority |
|---|---|---|
| S-1 | Search by product name, category and keywords, with debounced suggestions | P0 |
| S-2 | Results page reusing listing component and filters | P0 |
 
### 6.6 Cart
| ID | Requirement | Priority |
|---|---|---|
| C-1 | Line items with image, name, variant, price, quantity stepper, remove, line total | P0 |
| C-2 | Order summary: subtotal, delivery charge, total | P0 |
| C-3 | Delivery rule: flat charge (reference shows ₹40), free above a threshold (reference shows ₹999); both configurable in admin | P0 |
| C-4 | Cart persists for guests (local storage) and merges into the account cart on login | P0 |
| C-5 | Coupon code field | P1 |
| C-6 | Cart validates stock and current price against the server before checkout | P0 |
 
### 6.7 Checkout and payment
| ID | Requirement | Priority |
|---|---|---|
| K-1 | Three steps: Shipping → Payment → Confirmation | P0 |
| K-2 | Shipping form: name, phone, email, house/street, city, state, PIN code; validation; saved addresses for logged-in users | P0 |
| K-3 | Guest checkout allowed; option to create an account | P0 |
| K-4 | Payment methods: UPI (GPay, PhonePe etc.), credit/debit card, net banking via Razorpay; Cash on Delivery | P0 |
| K-5 | Server calculates all totals from database prices; client-sent prices are ignored | P0 |
| K-6 | Order is marked **paid** only after Razorpay signature verification and/or webhook | P0 |
| K-7 | Stock is reserved/decremented atomically on order placement; restored on cancellation or failed payment | P0 |
| K-8 | Confirmation page with order number, summary and expected delivery note; confirmation email | P0 |
| K-9 | COD availability and optional COD fee configurable in admin | P1 |
 
### 6.8 Customer account
| ID | Requirement | Priority |
|---|---|---|
| A-1 | Register, login, logout, forgot/reset password | P0 |
| A-2 | Profile and address book | P0 |
| A-3 | Order history with status and detail view | P0 |
| A-4 | Order cancellation request before shipping | P1 |
| A-5 | Wishlist | P1 |
 
### 6.9 Brand and content pages
| ID | Requirement | Priority |
|---|---|---|
| B-1 | Our Story page (bilingual copy, imagery) | P0 |
| B-2 | Founder page / section | P0 |
| B-3 | Gift & Corporate page: premium packaging and gift box showcase, **Request a Quote** form | P0 |
| B-4 | Partner With Us page: audience (distributors, retailers, supermarkets, hotels, restaurants, cafes), farm-to-home process (source, select, process, pack), forms for Distributor, Wholesale and Retailer enquiries | P0 |
| B-5 | Contact page: form, WhatsApp link, email, address, map link | P0 |
| B-6 | Policy pages (Shipping, Returns, Privacy, Terms) and FAQ | P0 |
| B-7 | Recipes and Stories: list and detail pages, linked to products | P1 |
 
### 6.10 Enquiries
| ID | Requirement | Priority |
|---|---|---|
| E-1 | Single enquiry model with `type`: contact, gifting, distributor, wholesale, retailer | P0 |
| E-2 | Fields: name, mobile, email (optional), enquiry type, company (B2B), message | P0 |
| E-3 | Spam protection (honeypot field + rate limit) | P0 |
| E-4 | Email notification to the client on each submission | P0 |
 
### 6.11 Admin panel
| ID | Requirement | Priority |
|---|---|---|
| M-1 | Admin login; access restricted by `role === 'admin'` on both UI and API | P0 |
| M-2 | **Dashboard**: today's / weekly / monthly sales, order counts by status, low-stock list, recent orders, recent enquiries | P0 |
| M-3 | **Products**: list with search and filters; create, edit, delete/archive; fields below; multiple image upload and reorder; featured flag; draft/published status | P0 |
| M-4 | **Variants** per product: weight or flavour, SKU, price, MRP, stock | P0 |
| M-5 | **Categories**: create, edit, reorder, image and description | P0 |
| M-6 | **Orders**: list with filters (status, payment, date); detail view; update status (placed → packed → shipped → delivered → cancelled); add courier name and tracking number; notes | P0 |
| M-7 | Order invoice (printable) | P1 |
| M-8 | **Customers**: list and order history | P1 |
| M-9 | **Enquiries**: inbox with type filter, status (new / contacted / closed), notes | P0 |
| M-10 | **Site settings**: announcement bar text, hero content, free-shipping threshold, delivery charge, COD toggle, contact details, social links, FSSAI number | P0 |
| M-11 | **Recipes**: create, edit, publish | P1 |
| M-12 | **Coupons**: create, edit, limits and expiry | P1 |
| M-13 | Export orders to CSV | P1 |
 
**Product fields:** name, slug, category, short description, long description, ingredients, nutrition table, how to use, storage, key features, suitable-for tags, veg flag, images, variants, featured flag, SEO title and description, status.
 
**Order statuses:** `pending_payment`, `placed`, `packed`, `shipped`, `delivered`, `cancelled`, `refunded`.
 
## 7. Data model (MongoDB / Mongoose)
 
| Collection | Key fields |
|---|---|
| **User** | name, email, phone, passwordHash, role (`customer`/`admin`), addresses[], createdAt |
| **Category** | name, slug, description, image, order, isActive |
| **Product** | name, slug, category (ref), shortDesc, longDesc, ingredients, nutrition, howToUse, storage, features[], isVeg, images[], variants[{sku, label, weight, price, mrp, stock}], isFeatured, status, seo{title, description}, ratingAvg, ratingCount |
| **Cart** (optional, logged-in) | user (ref), items[{product, variantSku, qty}] |
| **Order** | orderNumber, user (ref or guest info), items[{product, name, variantLabel, sku, price, qty, image}] *(snapshot)*, shippingAddress, subtotal, deliveryCharge, discount, total, payment{method, status, razorpayOrderId, razorpayPaymentId}, status, tracking{courier, number}, notes, timestamps |
| **Enquiry** | type, name, mobile, email, company, message, status, notes, createdAt |
| **Recipe** *(P1)* | title, slug, image, body, relatedProducts[], isPublished |
| **Review** *(P1)* | product, user, rating, comment, isApproved |
| **Coupon** *(P1)* | code, type, value, minOrder, validFrom, validTo, usageLimit, usedCount |
| **SiteSettings** | announcement, hero{...}, freeShippingThreshold, deliveryCharge, codEnabled, contact{...}, social{...}, fssaiNumber |
 
Indexes: `Product.slug` (unique), `Product.category`, text index on `name` and `shortDesc` for search, `Order.orderNumber` (unique), `Order.user`.
 
## 8. API outline (REST, JSON)
 
```
Auth        POST /api/auth/register | /login | /logout | /forgot-password | /reset-password
            GET  /api/auth/me
Catalogue   GET  /api/categories
            GET  /api/products            (filters: category, price, weight, veg, inStock, sort, page, q)
            GET  /api/products/:slug
Cart        POST /api/cart/validate       (re-prices and checks stock)
Orders      POST /api/orders              (creates order + Razorpay order)
            POST /api/payments/verify     (signature verification)
            POST /api/payments/webhook    (Razorpay webhook)
            GET  /api/orders/mine | /api/orders/:id
Enquiries   POST /api/enquiries
Content     GET  /api/settings | /api/recipes | /api/recipes/:slug
Admin       /api/admin/products  | /categories | /orders | /enquiries
            /api/admin/customers | /settings   | /dashboard | /upload
```
 
All `/api/admin/*` routes require authentication and the admin role.
 
## 9. Design requirements
 
Derived from the client reference images.
 
- **Look and feel:** warm, earthy, premium natural-food brand. Forest-green headers and sections, cream backgrounds, gold accents for CTAs and highlights, rich food photography with leaf, spice and landscape imagery.
- **Palette:** forest green (primary), charcoal, cream, gold, plus olive, red, yellow and brown used for product-variant colouring. Exact hex values to be taken from the palette strip in the client's reference sheet.
- **Typography:** Playfair Display (headings), Montserrat (body and navigation), Noto Serif Devanagari (Hindi text), Allura (signature/script accents).
- **Components to build once and reuse:** product card, trust-icon row, section heading with "View All" link, banner card, enquiry form, quantity stepper, variant chip, breadcrumb, filter sidebar, order summary.
- **Responsive:** mobile-first; reference includes mobile home and story views. Filter sidebar becomes a drawer on mobile.
- **Bilingual content:** Hindi and English appear together in hero, story and recipes. Hindi text must render correctly on all devices.
## 10. Non-functional requirements
 
| Area | Requirement |
|---|---|
| **Performance** | Lazy-load images and admin routes, serve optimised images (Cloudinary transforms, WebP), code-split by route |
| **SEO** | Per-page title/meta (react-helmet-async), clean slugs, Product and Breadcrumb schema, sitemap.xml and robots.txt. Because the storefront is a React SPA, add prerendering or a prerender service for key pages if search visibility is a priority |
| **Security** | httpOnly JWT cookies, bcrypt, helmet, CORS allow-list, rate limiting, input validation (Zod/Joi), Mongo sanitisation, server-side price calculation, admin role checks on every admin route, no secrets in the client |
| **Reliability** | Payment webhook idempotency, atomic stock updates, order snapshots so later price edits don't change past orders |
| **Accessibility** | Semantic HTML, alt text, keyboard navigable forms and menus, sufficient colour contrast (check gold on cream) |
| **Privacy** | Privacy policy, minimal data collection, no storing of card details (handled by Razorpay) |
| **Browser support** | Latest Chrome, Safari, Edge, Firefox; Android Chrome and iOS Safari |
| **Observability** | Server error logging; basic uptime monitoring |
 
## 11. Technical architecture
 
```
okhariindia/
├── client/     React (Vite) + Tailwind; storefront and lazy-loaded /admin routes
└── server/     Express API: models/, routes/, controllers/, middleware/, config/
```
 
- **Database:** MongoDB Atlas
- **Media:** Cloudinary (uploads via multer)
- **Payments:** Razorpay (orders, checkout, signature verification, webhooks)
- **Email:** Nodemailer or Resend (order confirmation, enquiry alerts, password reset)
- **Hosting (suggested):** frontend on Vercel or Netlify, API on Render or Railway, MongoDB Atlas, custom domain with HTTPS
- **Client data layer:** React Query for server data, Context or Zustand for cart and auth state
## 12. Compliance and business rules
 
- Display the **FSSAI licence number** on the footer and product/label pages (confirm requirements with the client).
- Product claims ("100% natural", "no added preservatives") must match the approved label claims.
- GST: confirm whether prices are tax-inclusive and whether invoices need GSTIN and HSN codes.
- Publish Shipping, Returns/Refund, Privacy and Terms pages before launch; Razorpay requires them for activation.
- Packaged drinking water has its own licensing and logistics considerations; confirm whether it is sold online or B2B only.
## 13. Assumptions and open questions
 
**Assumptions**
- All images in the references are concept renders. Final product photography and label artwork will be supplied by the client.
- Prices shown in the references (e.g. Haldi ₹79, Mirchi ₹89, Makhana Classic ₹149, Ilayachi ₹299, Chaipatti ₹199, Water ₹20) are placeholders.
- Delivery within India only.
**Open questions for the client**
1. Official brand spelling and logo files (OKHARIINDIA vs OKHARI INDIA).
2. Full product catalogue: names, SKUs, weights, flavours, prices, MRP, GST, stock, descriptions, nutrition data.
3. Is packaged water sold online, or B2B only?
4. Shipping: delivery zones, charges, courier partner, free-shipping threshold, expected delivery times.
5. Is COD required? Any COD fee or PIN-code restrictions?
6. Razorpay account ready? Business and GST documents available?
7. FSSAI licence number, GSTIN and registered address for footer and invoices.
8. Who will manage products and orders after launch, and how many admin users?
9. Is an English/Hindi language toggle required, or is mixed-language copy enough?
10. Domain name, hosting preference, and the launch deadline.
11. Return and refund policy wording.
12. Social handles (Instagram, Facebook, YouTube, X) and WhatsApp business number.
## 14. Milestones (suggested)
 
| Milestone | Deliverables |
|---|---|
| **M1: Foundation** | Repo setup, design tokens, server setup, MongoDB models, auth, product and category API |
| **M2: Admin core** | Admin login, product and variant CRUD with image upload, categories, site settings |
| **M3: Storefront browse** | Header/footer, home, category listing with filters, product detail, search |
| **M4: Cart and checkout** | Cart, checkout flow, Razorpay integration, COD, stock handling, confirmation emails |
| **M5: Orders and accounts** | Customer account, order history, admin orders and dashboard |
| **M6: Brand and B2B** | Story, founder, gift and corporate, partner pages, enquiry forms and admin inbox, policies |
| **M7: Hardening and launch** | SEO, performance, security review, mobile QA, payment end-to-end tests, deployment, domain |
| **Phase 2** | Recipes, reviews, coupons, wishlist, invoice, shipping integration, language toggle |
 
## 15. Risks
 
| Risk | Mitigation |
|---|---|
| Payment or stock bugs causing wrong orders | Server-side pricing, atomic stock updates, webhook verification, end-to-end tests with Razorpay test mode |
| SPA search visibility | Per-page meta tags, sitemap, structured data; prerendering for key pages if needed |
| Content delays (photos, catalogue) | Build with seed data; make catalogue import via admin early |
| Scope creep (B2B, recipes, language toggle) | Keep to the phased scope; log new requests into Phase 2 |
| Compliance gaps (FSSAI, policies) | Collect licence and policy content from the client in week one |
 