# Design System & UI Specification — OKHARIINDIA

**Project:** OKHARIINDIA D2C Storefront, B2B Brand Site & Admin Panel  
**Stack:** React (Vite) + Tailwind CSS (MERN Stack)  
**Version:** 1.0  
**Status:** Draft (Pending Final Brand Assets & Exact Hex Codes from Client)

---

## 1. Design Philosophy & Visual Direction

OKHARIINDIA is a heritage-meets-modern Indian D2C food and beverage brand (spices, makhana, tea, packaged water) with a B2B gifting and wholesale arm. 

* **Storefront Aesthetic:** Warm, earthy, editorial, and trustworthy. It balances traditional Indian culinary warmth (forest greens, warm creams, muted gold, Devanagari typography) with clean, high-converting modern e-commerce patterns.
* **Admin Panel Aesthetic (`/admin/*`):** Clean, utilitarian, and high-contrast. It drops the decorative serif headings and script accents in favor of `Montserrat` (or system UI sans), crisp white cards, and subtle forest-green accents so store operators can process orders and manage inventory without visual fatigue.
* **Bilingual Harmony:** English serves as the primary interface language, while Hindi (`Noto Serif Devanagari`) is woven into hero taglines, brand storytelling, and recipe titles to reinforce authenticity.

---

## 2. Color System & Design Tokens

> **Note for Implementation:** The hex codes below are curated defaults matching the reference palette. Replace them with the exact hex values from the client's palette strip (Reference Image 2) before final build.

### 2.1 Core Brand Palette (Storefront)

| Token Name | Role | Default Hex | Tailwind Class | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `--color-brand-forest` | Primary Brand | `#1B3B2B` | `bg-brand-forest` | Announcement bar, primary buttons, footer, headings |
| `--color-brand-forest-hover` | Primary Hover | `#132A1F` | `bg-brand-forest-dark` | Button hover states, active nav indicators |
| `--color-brand-cream` | Primary Surface | `#FAF6EE` | `bg-brand-cream` | Main page background, alternating editorial sections |
| `--color-brand-cream-alt` | Secondary Surface | `#F2EBD9` | `bg-brand-cream-alt` | Trust strip, card backgrounds, testimonial blocks |
| `--color-brand-gold` | Accent | `#C59B43` | `text-brand-gold` | Borders, dividers, star ratings, badges, subtle highlights |
| `--color-brand-gold-light` | Accent Tint | `#E8D4A2` | `bg-brand-gold-light` | Pill backgrounds, hover highlights on dark backgrounds |

### 2.2 Product Variant & Category Accents

Used sparingly for category badges, pack-color coordination, and subtle card accents:

| Token Name | Category / Variant Association | Default Hex |
| :--- | :--- | :--- |
| `--color-accent-olive` | Tea / Herbal / Whole Spices | `#6B7A40` |
| `--color-accent-red` | Chilli / Garam Masala / Hot | `#A83226` |
| `--color-accent-yellow` | Turmeric / Haldi / Saffron | `#D99B26` |
| `--color-accent-brown` | Earthy Spices / Roasted Makhana | `#6E472B` |

### 2.3 Neutrals & Semantic States

| Token Name | Role | Hex | Usage |
| :--- | :--- | :--- | :--- |
| `--color-ink-primary` | Primary Text | `#1F2421` | Body copy, product titles |
| `--color-ink-secondary` | Muted Text | `#5A635D` | Descriptions, metadata, breadcumbs, placeholders |
| `--color-border-subtle` | Borders | `#E2DACB` | Card borders, input outlines, table dividers |
| `--color-surface-white` | Pure White | `#FFFFFF` | Product cards, modals, checkout forms, admin cards |
| `--color-status-success` | Success / Veg Icon | `#1E7E34` | In-stock, order delivered, Indian Veg mark |
| `--color-status-warning` | Warning | `#D97706` | Low stock alerts, pending enquiries |
| `--color-status-error` | Error / Destructive | `#C53030` | Out of stock, form errors, cancelled orders |

### 2.4 Suggested `tailwind.config.js` Extension

```javascript
// client/tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        brand: {
          forest: '#1B3B2B',
          'forest-dark': '#132A1F',
          cream: '#FAF6EE',
          'cream-alt': '#F2EBD9',
          gold: '#C59B43',
          'gold-light': '#E8D4A2',
        },
        variant: {
          olive: '#6B7A40',
          red: '#A83226',
          yellow: '#D99B26',
          brown: '#6E472B',
        },
        ink: {
          primary: '#1F2421',
          secondary: '#5A635D',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Montserrat', 'system-ui', 'sans-serif'],
        hindi: ['"Noto Serif Devanagari"', 'serif'],
        script: ['Allura', 'cursive'],
      },
    },
  },
};
```

---

## 3. Typography

Load Google Fonts in `client/index.html` with `display=swap` to prevent invisible text during load:
* **Headings:** `Playfair Display` (Weights: 500, 600, 700)
* **Body & UI:** `Montserrat` (Weights: 400, 500, 600, 700)
* **Hindi Content:** `Noto Serif Devanagari` (Weights: 400, 600, 700)
* **Signature / Accent:** `Allura` (Weight: 400 — used strictly for founder signature and decorative sub-labels)

### Type Scale

| Element | Font Family | Desktop Size | Mobile Size | Weight | Line Height |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Hero Display (H1) | Playfair Display | `48px`–`56px` | `32px`–`36px` | 700 | `1.15` |
| Hindi Hero Tagline | Noto Serif Devanagari | `22px`–`26px` | `18px`–`20px` | 600 | `1.5` |
| Section Heading (H2) | Playfair Display | `32px`–`36px` | `24px`–`28px` | 600 | `1.25` |
| Card / Subheading (H3) | Playfair Display | `20px`–`22px` | `18px` | 600 | `1.3` |
| UI Subhead / Nav | Montserrat | `14px`–`15px` | `14px` | 600 | `1.4` |
| Body Copy | Montserrat | `15px`–`16px` | `14px`–`15px` | 400 | `1.65` |
| Small / Metadata / Price MRP | Montserrat | `12px`–`13px` | `12px` | 500 | `1.4` |
| Signature Accent | Allura | `32px` | `26px` | 400 | `1.2` |

> **Typography Rule for Hindi:** Always give `Noto Serif Devanagari` slightly more vertical breathing room (`leading-relaxed` / `1.5–1.6`) so matras (vowel signs) never clip against adjacent lines.

---

## 4. Layout, Grid & Spacing

* **Max Container Width:** `1280px` (`max-w-7xl mx-auto`), with horizontal padding `px-4 sm:px-6 lg:px-8`.
* **Section Vertical Rhythm:** `py-12 md:py-20` between homepage bands to keep the editorial feel uncluttered.
* **Breakpoints:** Standard Tailwind breakpoints (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`).
* **Border Radius:**
  * Cards & Containers: `rounded-xl` (`12px`)
  * Buttons & Inputs: `rounded-lg` (`8px`)
  * Pills / Badges / Variant Chips: `rounded-full` or `rounded-md` (`6px`)
* **Elevation:** Prefer subtle borders (`border border-[#E2DACB]`) over heavy drop shadows on cream backgrounds. Use `shadow-sm` for cards and `shadow-lg` strictly for sticky headers, dropdowns, and drawers.

---

## 5. Core UI Components (Storefront)

### 5.1 Buttons
* **Primary CTA:** `bg-brand-forest text-brand-cream hover:bg-brand-forest-dark px-6 py-3 rounded-lg font-medium transition`
* **Secondary / Outline:** `border border-brand-forest text-brand-forest hover:bg-brand-forest hover:text-brand-cream px-6 py-3 rounded-lg font-medium transition`
* **Gold Accent CTA (e.g., Buy Now / Hero):** `bg-brand-gold text-white hover:brightness-95 px-6 py-3 rounded-lg font-semibold`
* **Disabled State:** `opacity-50 cursor-not-allowed`

### 5.2 Product Card
* **Aspect Ratio:** `aspect-[4/5]` or `aspect-square` container with `#FFFFFF` or subtle `#F2EBD9` backdrop and `object-contain p-4` so product packs never get cropped.
* **Top-Left Overlay:** Discount badge (e.g., `15% OFF` in gold/red) or `Bestseller` pill.
* **Top-Right Overlay:** Standard Indian FSSAI Vegetarian indicator (green circle inside a green-bordered square, `16px × 16px`).
* **Body:**
  * Category label (small uppercase `Montserrat`, muted).
  * Product Name (`Playfair Display`, 2-line clamp).
  * Quick Weight Selector pills (e.g., `100g`, `200g`, `500g`) — updates displayed price dynamically.
  * Price row: Selling Price (`₹149`, bold) + strikethrough MRP (`₹175`, muted).
  * Full-width `Add to Cart` button (switches to a `- [qty] +` stepper once in cart).

### 5.3 Form Inputs & Validation
* White background, `1px solid #E2DACB`, focus ring `focus:ring-2 focus:ring-brand-gold focus:border-brand-forest`.
* Inline error messages directly beneath the field in `#C53030` (`12px`).

### 5.4 Navigation & Header
* **Top Announcement Bar:** Full-width `bg-brand-forest text-brand-cream text-xs py-2 text-center` (dynamically driven by `SiteSettings`, e.g., *"Free shipping on orders above ₹999"*).
* **Main Navbar (Sticky):**
  * Left: Official Wordmark / Logo (`[TBD: OKHARIINDIA vs OKHARI INDIA]`).
  * Center (Desktop): `Shop` (dropdown: Spices, Makhana, Tea, Water), `Our Story`, `Recipes`, `Gifting & Corporate`, `Partner With Us`, `Contact`.
  * Right: Search icon (opens search modal/bar), Account icon, Cart icon with gold item-count badge.
  * Mobile: Hamburger menu drawer on the left, Logo centered, Cart on the right.

---

## 6. Storefront Page Blueprints

### 6.1 Home Page (`/`)
Ordered top-to-bottom per reference layouts:
1. **Announcement Bar + Sticky Header**
2. **Hero Banner:** Full-bleed or split editorial hero. English headline (`Playfair Display`), Hindi tagline (`Noto Serif Devanagari`), primary CTA (`Shop Signature Spices`), secondary CTA (`Our Story`).
3. **Trust Strip:** 4-column horizontal bar on `bg-brand-cream-alt` with gold line-icons (e.g., *100% Pure & Natural*, *Direct from Farms*, *FSSAI Certified*, *Pan-India Delivery*).
4. **Shop by Category:** 4 visual category tiles (`Spices`, `Makhana`, `Tea`, `Packaged Water` — *note: confirm if Water links to shop or B2B enquiry*).
5. **Signature Products:** 4-column grid (horizontal scroll carousel on mobile) of featured products with quick variant selection.
6. **Why OKHARIINDIA:** 3–4 pillar feature section with warm photography and icons.
7. **Founder Story Teaser:** Split layout (portrait image + brief quote + `Allura` script founder signature + `Read Our Story` link).
8. **Gifting & Partner Banners:** Two side-by-side rich cards (`Corporate & Festive Gifting` and `Become a Distributor / Wholesaler`) with dark green overlays and gold borders.
9. **Recipes Preview:** 3-card grid showing dish photo, English/Hindi title, prep time, and linked OKHARIINDIA spice used.
10. **Instagram / Community Grid:** 4–6 square photo tiles with handle `@okhariindia` (Phase 2 live feed; static curated gallery for Phase 1).
11. **Quick Enquiry Form:** Compact form for bulk/general queries.
12. **Footer:** Forest green background, cream text, gold section headings. Columns: Brand blurb + FSSAI License No. (`[TBD]`), Quick Links, Policies (Shipping, Returns, Privacy, Terms), Contact info & social links.

### 6.2 Category / Shop Page (`/shop`, `/category/:slug`)
* **Header:** Breadcrumbs + Category Title + short SEO description.
* **Layout:** 2-column on desktop (`260px` sticky filter sidebar + fluid product grid). On mobile, filters collapse into a slide-over bottom/left drawer triggered by a `Filter & Sort` sticky bar.
* **Filters:** Sub-category/Type, Price Range slider/buckets, Weight (`30g`, `100g`, `200g`, `500g`, `1kg`), Veg/Non-Veg, In Stock toggle.
* **Top Toolbar:** Result count ("Showing 1–12 of 24 products") + Sort dropdown (`Featured`, `Price: Low to High`, `Price: High to Low`, `Newest`).
* **Grid:** 3 columns on desktop (`lg:grid-cols-3`), 2 columns on mobile (`grid-cols-2`), followed by numbered pagination.

### 6.3 Product Detail Page (`/product/:slug`)
* **Above the Fold (2-Column Split):**
  * **Left:** Main product image with hover zoom + thumbnail strip below (supports pack front, back/nutrition label, and lifestyle dish shot).
  * **Right:** Veg icon + Category, Product Title (`Playfair Display`), Price + MRP + GST inclusive note (`Inclusive of all taxes`), Weight Variant Selector (selectable cards showing weight & price), Stock status indicator, Quantity stepper (`- 1 +`), and Dual CTAs (`Add to Cart` outline + `Buy Now` solid forest green).
* **Below the Fold — Tabbed Information:**
  * Clean horizontal tabs (accordion on mobile): `Description`, `Ingredients`, `Nutrition Facts` (structured table), `How to Use`, `Storage`.
* **Cross-Sell:** `"You May Also Like"` 4-product horizontal row.

### 6.4 Cart Drawer & 3-Step Checkout (`/cart`, `/checkout`)
* **Slide-over Cart Drawer:** Shows item thumbnail, title, selected weight, quantity stepper, remove button, and a **Free Shipping Progress Bar** (e.g., *"Add ₹250 more for FREE shipping!"* based on `SiteSettings.freeShippingThreshold`).
* **Checkout Progress Stepper:** `1. Shipping` → `2. Payment` → `3. Confirmation`.
  * **Step 1 (Shipping):** Saved address picker (for logged-in users) or clean address form (Name, Phone, Pincode, Address, City, State). Persistent Order Summary card on the right showing Subtotal, Delivery Fee (`₹40` or `FREE`), and Total.
  * **Step 2 (Payment):** Radio cards for **Online Payment (UPI, Cards, Net Banking via Razorpay)** and **Cash on Delivery (COD)** (if enabled). Clicking "Pay Now" opens the Razorpay modal.
  * **Step 3 (Confirmation):** Green checkmark, Order ID, estimated delivery message, itemized summary, and `Continue Shopping` / `View Order` buttons.

### 6.5 Brand, B2B & Recipe Pages
* **Our Story & Founder (`/our-story`, `/founder`):** Editorial long-form layout (`max-w-4xl`), alternating text/image blocks, pull quotes in `Playfair Display`, Hindi callouts, and `Allura` signature.
* **Gift & Corporate (`/gifting`) & Partner With Us (`/partner`):** Value proposition cards (MOQ info, custom branding, pan-India logistics) + dedicated enquiry form (submits to `/api/enquiries` with `type: 'gifting' | 'distributor' | 'wholesale' | 'retailer'`).
* **Recipes (`/recipes`, `/recipes/:slug`):** Filterable recipe grid; detail page features hero image, prep/cook time badges, ingredients checklist (with direct "Buy this spice" mini-cards), and numbered steps.

---

## 7. Admin Panel UI Specification (`/admin/*`)

The admin panel lives inside the same React app (lazy-loaded) with a dedicated layout shell.

* **Color Adaptation:** Page background `#F4F5F7` (cool light gray), cards `#FFFFFF`, sidebar `#1B3B2B` (brand forest green) with `#FAF6EE` text and `#C59B43` active state indicator.
* **Typography:** `Montserrat` exclusively (no `Playfair Display` or `Allura` in tables/forms for maximum legibility).
* **Navigation Shell:**
  * Fixed left sidebar (`240px`, collapsible on tablet/mobile) with links: `Dashboard`, `Products`, `Categories`, `Orders`, `Enquiries`, `Recipes`, `Site Settings`, and a `View Storefront ↗` footer link.
  * Top utility bar with current page title, admin user badge, and `Logout`.

### Key Admin Views
1. **Dashboard:** 4 KPI metric cards (Total Revenue, Orders Today, Pending Enquiries, Low-Stock Items) + Recent Orders table + Low-Stock Alert list (highlighting variants with `stock <= 10`).
2. **Products Manager:** Searchable/filterable data table (Thumbnail, Name, Category, Variants count, Stock status, Actions). Create/Edit modal or page with:
   * Multi-image drag-and-drop uploader (Cloudinary).
   * Dynamic **Variants Repeater** (`Weight`, `SKU`, `Price ₹`, `MRP ₹`, `Stock`).
   * Tabbed textareas for Description, Ingredients, Nutrition, How to Use, Storage.
3. **Orders Manager:** Filter tabs (`All`, `Placed`, `Packed`, `Shipped`, `Delivered`, `Cancelled`). Clicking an order opens a detail drawer/page with customer address, Razorpay payment ID/status, status dropdown, and a **Print Invoice** button (`@media print` clean black-and-white GST invoice layout).
4. **Enquiries Inbox:** Tabbed by type (`All`, `Contact`, `Gifting`, `Partner`) with status badges (`New`, `In Progress`, `Resolved`).
5. **Site Settings:** Simple single-column form to update Announcement Bar text, Hero Headline/Tagline, Free Shipping Threshold (`₹999`), and Standard Delivery Charge (`₹40`).

---

## 8. UX States, Accessibility & Performance

* **Loading States:** Use skeleton shimmer cards matching the exact geometry of product cards and table rows instead of full-page spinners.
* **Empty States:** Friendly illustrations/icons with clear CTAs (e.g., empty cart → *"Your spice box is empty — Explore Bestsellers"*).
* **Toast Notifications:** Top-right non-blocking toasts for `Added to cart`, `Order status updated`, or API errors.
* **Accessibility (WCAG AA):**
  * Ensure text contrast ratio $\ge 4.5:1$ (avoid placing light gold text directly on cream backgrounds—use gold for borders, icons, or dark-green backgrounds only).
  * All interactive elements must support keyboard focus (`focus-visible:outline-brand-gold`).
  * Proper `alt` tags on all product and recipe photography; `aria-label` on icon-only buttons.
* **Image Optimization:** Serve Cloudinary images using automatic format and quality parameters (`f_auto,q_auto`) and responsive widths (`w_400` for thumbnails, `w_800` for PDP).

---

## 9. Pending Client Design Dependencies

Before finalizing production styling and assets, confirm the following with the client:
1. **Official Brand Wordmark & Logo:** Clarify `"OKHARIINDIA"` vs `"OKHARI INDIA"` and obtain SVG/PNG logo files (light and dark variants).
2. **Exact Hex Palette:** Extract exact hex codes from Reference Image 2 and update `tailwind.config.js`.
3. **Real Product Photography:** Replace concept renders with high-resolution pack shots (front, back, lifestyle) on transparent or uniform backgrounds.
4. **FSSAI License Number:** Required for the footer and product compliance metadata.
5. **Packaged Water UX:** Confirm whether Water appears as a standard buyable D2C category or routes users to a B2B/bulk enquiry page.