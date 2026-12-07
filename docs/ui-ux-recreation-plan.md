# Ashraf Jewellers — Reference-Based UI/UX Recreation
## Phase 1 Analysis + Design & Implementation Plan
_Prepared before any code changes, as requested. No source files have been modified._

---

## 0. How this was produced (and what is verified vs. not)

| Source | Method | Confidence |
|---|---|---|
| Hanif Jewellers homepage, collection pages, PDP | Live page retrieval of `hanifjewellers.com` (desktop content model) | **Verified**: content structure, section order, navigation groups, card anatomy, pricing display, CTA wording, delivery copy |
| Hanif Jewellers interactions (hover timings, exact CSS, breakpoints, cart drawer motion) | Not directly inspectable from this environment (no browser session to the external site; outbound sandbox access is restricted to package registries/GitHub) | **Not verified** — I will not invent this. Section 12 below states exactly which interaction behaviours I will infer from observed structure vs. verify once you supply screenshots or I can inspect a browser session |
| Your codebase | Full read of every component, page, context, type, rule, and server file | **Verified** |

Where the reference could not be inspected directly, the plan uses **design principles that are objectively visible in the retrieved markup** (full-bleed editorial imagery, centred serif wordmark, hairline rules, minimal CTA language, asymmetric campaign blocks) and **does not claim** specific millisecond timings or undocumented hover states.

---

## 1. Reference analysis — what the Hanif experience actually is

### 1.1 Composition model
The reference is **not** a "product grid website". It is an **editorial magazine with a storefront attached**:

1. Thin utility bar (phone, email, store locator) → transparent logo header → overlay navigation.
2. A 100 vh campaign hero (desktop video, portrait image on mobile) with a single low-emphasis CTA.
3. Alternating **full-bleed campaign bands** and **contained product rails**.
4. Very generous vertical rhythm — sections are separated by 96–160 px of white space, not borders.
5. Product cards are quiet: image first, small title, price, "Discover More". No badges, no star ratings clutter, no discount noise.
6. Copy is short, poetic, and sparse (2–3 sentences per section maximum).

### 1.2 Observed section sequence (homepage)
| # | Block | Notes |
|---|---|---|
| 1 | Preloader / wordmark reveal | Brand mark fades, page reveals beneath |
| 2 | Utility bar | `+92 307 0222666`, email, `Our Stores` |
| 3 | Header | Wordmark, primary nav (`Collections`, `High End / Bespoke`, `Bridal`, `SEASONAL`, `Lifestyle`), search / account / wishlist / bag icons |
| 4 | Mega-menu drawers | Large imagery + grouped links, not a flat strip |
| 5 | Hero | Full-bleed campaign film/portrait, single `Discover More` |
| 6 | Featured jewellery | Multi-image cards with in-card `Previous`/`Next`, `PKR 322,000`, `Discover More` |
| 7 | Campaign banner slider | Full-width, minimal overlay type |
| 8 | Bespoke Collection | Centred heading, 3-line poetic paragraph, named sub-collection tiles (`Hasht`, `Qaws`, `NAGAR`, `Gulposh`, `Tawoos`, `Gohar`) |
| 9 | Brand feature blocks | Split image/copy, `Shop the collection` |
| 10 | Footer | Multi-column: collections, client care, boutiques, contact, social |

### 1.3 Collection page model (verified on `/collections/gehnawa`, `/collections/hasht`)
- Full-bleed desktop banner + separate vertical mobile banner.
- Story block: collection name in large serif, 1–2 paragraphs of narrative copy.
- WhatsApp `Book an Appointment` CTA (not "Add to cart").
- **Lookbook sliders**: "Look 1 … Look 6", multi-image carousels per look.
- Sub-collection storytelling with alternating image left/right and repeated appointment CTA.

→ Takeaway: collection pages are **campaign pages first, listings second**. Our current `/collections/:slug` is a filter toolbar + card grid. This is the single biggest structural gap.

### 1.4 PDP model (verified on `/products/gold-ring-r279994`)
- Two-up gallery (studio cutout + lifestyle) with thumbnails.
- Title and SKU on the same baseline row.
- "Main Features" short list: `Metal: 21k`, `Weight: 7.26g`.
- Price `PKR 322,000` + explicit gold-rate fluctuation disclaimer.
- Ring size selector (Asian sizing) + `View Size Chart` modal trigger.
- Two CTAs only: `Buy Now` (solid) and `Talk to an Expert` (WhatsApp, secondary).
- `Estimated delivery time is 14 to 15 business days`.
- `You May Also Like` carousel.

### 1.5 Design DNA to reproduce (principles, not assets)
- **Whitespace as luxury signal** — the page breathes; jewellery is never crowded.
- **Serif display + restrained sans body**; letterspaced micro-labels in uppercase.
- **Photography dominates**: 4:5 portrait product crops, 3:4 collection tiles, 16:9 and 21:9 campaign bands.
- **Near-square, low-radius geometry** — pills are reserved for chips/filters only.
- **One primary action per viewport**, secondary as a hairline-outlined twin.
- **Motion is slow and confident**: image scale 1.00 → 1.04 over ~900 ms, type fade-up over ~600 ms, no bounce.

---

## 2. Existing application audit

### 2.1 Stack (verified)
- React 19 + Vite 8 + TypeScript, Tailwind CSS v4 via `@tailwindcss/vite`.
- `motion` v12 (`motion/react`), `lucide-react`, `firebase` v13.
- Express 4 server (`tsx server.ts`) serving Vite middleware in dev + `/api/*` endpoints.
- No component library, no CSS modules — a single `src/index.css` with `@theme` tokens.

### 2.2 Current routes (`src/lib/router.ts`)
`/` · `/collections` · `/collections/:slug` · `/product/:slug` · `/features` + `/services` · `/about` · `/contact` · `/account` · `/checkout` · `/admin`
Custom History-API router, no dependency, `popstate` driven.

### 2.3 Current visual language (verified)
Floating white pill navbar (`rounded-full`, backdrop blur), `#F5F5F3` background, `#171717` ink, `#C5A15A` gold, all cards `rounded-[20–28px]` with `#E8E8E5` hairlines, mono numerals everywhere, three-column "Features" spec table.

**Verdict:** competent and clean, but it reads as a *modern SaaS-luxe* layout, not a *jewellery maison*. The redesign must remove the "dashboard card" feel: kill pill containers and heavy rounding on editorial blocks, go full-bleed, enlarge the serif, and let photography carry the page.

### 2.4 Firebase reality check (critical)
| Area | Current implementation | Implication |
|---|---|---|
| Auth | Google sign-in, admin email allowlist in `src/lib/firebase.ts` | Keep untouched |
| Firestore | Live real-time subscriptions in `StoreContext` (`settings/storeConfig`, `collections`, `products`, `orders`, `users/*`) | Keep untouched |
| **Storage** | **Not used at all.** Admin image upload → canvas-compressed **base64 data URL** stored inside the Firestore document (960 px max, `compressImageFile` in `AdminPage.tsx`) | Cannot honestly claim "Firebase Storage integration"; new imagery must respect the ~1 MB/doc limit. Recommend a later optional migration, not part of this redesign |
| Rules | Hardened `hasAll`/`hasOnly` field allowlists; `products.collectionSlug ∈ [gold, bridal, diamond]`, `category ∈ [rings, necklaces, bracelets, bangles, earrings, bridal-sets]`; `settings/storeConfig` has a closed key list | **Every new UI feature must map onto existing fields, or wait for a rules deployment** (see §4) |
| Server validation | `/api/payments/verify` recomputes and HMAC-signs totals; `/api/gold-rates` caches live XAU/USD → PKR | Preserve verbatim; checkout UI changes must not alter the payload contract |
| Reviews | Firestore transaction append with rule-level author/size checks | Preserve; restyle presentation only |

### 2.5 Feature inventory vs. requested scope
| Requirement | Status today |
|---|---|
| Announcement bar | ✗ missing |
| Mega menu | ✗ missing (flat link row) |
| Hero with 2 CTAs | ~ partial (3 metal chips + 2 CTAs, not editorial) |
| Brand introduction | ✗ missing |
| Signature collections (large editorial tiles) | ~ exists, card-style |
| Featured products with quick view / wishlist / add to cart | ~ wishlist + cart ✓, **quick view ✗**, hover image swap ✗ |
| Bridal campaign section | ✗ missing |
| Bespoke section + design enquiry | ✗ missing |
| Craftsmanship | ~ merged into "Features" |
| Our Services (4) | ✓ exists (card grid) |
| Store experience + Google Maps | ✗ missing on homepage (footer link only) |
| Instagram gallery | ✗ missing |
| Newsletter | ✗ missing |
| Premium footer | ~ exists, functional but plain |
| Search experience | ~ inline input on PLP only; **no global search overlay** |
| PLP filters (purity, price, sort, pagination) | ~ category + availability + sort; **no purity/price filters, no pagination/skeletons** |
| PDP zoom, size chart, sticky mobile CTA, delivery info | ~ zoom ✓, gallery ✓; **size selector, size chart, sticky bar ✗** |
| Cart drawer | ✓ functional, needs visual rebuild |
| Checkout / account / admin | ✓ functional, needs visual rebuild |
| Custom design requests (form + admin tab) | ✗ **does not exist anywhere** (no code, no collection) |
| Homepage banners admin | ~ image fields exist in `storeConfig` and collections |
| Wishlist page | ~ `wishlistIds` + toggle exist; no dedicated `/wishlist` route |
| Logo asset | ✗ **no logo file in the repository** (no SVG/PNG, no favicon) |

---

## 3. Brand & design system (Phase 2)

### 3.1 Tokens — replacing the current palette
| Token | Hex | Use |
|---|---|---|
| `--color-ivory` | `#F8F6F1` | Page canvas |
| `--color-white` | `#FFFFFF` | Cards, header-on-scroll, panels |
| `--color-champagne` | `#C6A15B` | Primary accent, active states, rules |
| `--color-antique` | `#A9823F` | Hover/pressed gold, small caps accents |
| `--color-charcoal` | `#25231F` | Ink, primary buttons |
| `--color-softgrey` | `#89847D` | Secondary text, meta |
| `--color-hairline` | `#E4E0D8` | 1 px dividers (warm, not cool grey) |

Implementation: extend `@theme` in `src/index.css`, then replace the hard-coded `#F5F5F3` / `#171717` / `#C5A15A` / `#E8E8E5` utilities across the ~20 files with semantic classes (`bg-ivory`, `text-charcoal`, `border-hairline`, `text-champagne`). This is a mechanical, build-verified refactor done stage by stage so nothing is half-migrated.

### 3.2 Typography
- **Display / headlines**: Cormorant Garamond (already loaded) — weights 300/400, `letter-spacing: -0.02em`, optical sizing via `clamp()`.
- **Body / UI**: Plus Jakarta Sans — 300/400/500, 15 px base, `line-height: 1.75`, `letter-spacing: 0.005em`.
- **Micro-labels**: 10.5–11 px, `0.24em` tracking, uppercase.
- **Numerals**: JetBrains Mono retained **only** for SKUs, gold rates, and price breakdowns (tabular). Prices on cards use the sans at 14–15 px medium — mono prices read as "tech", not "maison".
- Scale: `display clamp(3.25rem, 8.2vw, 8.25rem)` · `h2 clamp(2.125rem, 4vw, 3.5rem)` · `h3 1.75rem` · `lead 1.0625rem/1.8` · `body 0.9375rem` · `meta 0.6875rem`.

### 3.3 Geometry
- Radius: `2px` on buttons and inputs, `0` on images/editorial panels, `999px` **only** on filter chips and icon buttons.
- Hairlines: `1px` `#E4E0D8`, used as section separators and inside spec tables.
- Container: `max-w-[1440px]`, gutters `24 / 40 / 64 px`; campaign sections break the container to full-bleed.
- Buttons: height `48px` desktop / `46px` mobile; primary = charcoal fill → champagne on hover with `600ms` colour transition; secondary = 1 px charcoal outline → charcoal fill on hover. Uppercase 11 px, `0.18em`.

### 3.4 Photography system
Slot map (all original or AI-generated, **no reference imagery**):
`hero` (16:9 desktop / 4:5 mobile) · `collection tile` (3:4) · `product studio` (4:5) · `product lifestyle` (4:5) · `campaign band` (21:9) · `bridal` (4:5 + 16:9) · `bespoke` (1:1 + 4:5) · `craft macro` (1:1) · `store` (4:3 ×2) · `instagram` (1:1 ×6).
Today the repo holds **6 images**. The 14-section homepage needs ~18–22 distinct visuals. See §11 for the proposed sourcing plan.

---

## 4. Firestore compatibility contract (must-read before implementation)

The deployed rules are the real gate — editing `firestore.rules` locally does **not** change production until you deploy. Therefore the redesign is designed to be **100 % write-compatible with today's deployed rules**, with every schema extension isolated behind an optional flag.

| Feature | Safe approach under current rules |
|---|---|
| New collections: Signature, Heritage, Everyday Elegance, Bespoke | `collections` already allows **any** `^[a-z0-9-]+$` slug with the fixed field set → create documents with those slugs. Existing `gold` / `bridal` / `diamond` documents and IDs stay untouched. |
| Product membership of new collections | `products.collectionSlug` is locked to `gold | bridal | diamond`. **Do not add fields.** Membership is *derived*: Signature → `isFeatured` gold pieces; Heritage → bridal with antique finish / high weight; Everyday → gold under a weight threshold; Diamond → 18K/diamond group. All of these attributes are already admin-editable, so curation stays possible from the dashboard. |
| Editorial collection hero copy | Use existing `subtitle`, `description`, `imageUrl`, `startingPriceLabel`, `isFeatured`, `displayOrder`. |
| Homepage banner slots | Derive from `collections` (`isFeatured` + `displayOrder`) and `storeConfig.heroImage` / `featureCraftImage` / `featureLifestyleImage` / `heroTagline` / `heroSubtitle` / `featureQuote`. No new keys. |
| PDP extras (stone details, sizes, delivery) | Derived client-side: stones from `stoneCharge` + `description` + `craftsmanship` + `finish` + `hallmark`; ring sizes from a static size table in `src/lib/`, keyed by `category`. Original copy, no schema change. |
| Custom design requests | Requires a **new** `designRequests` collection → needs a rules addition + deploy. Interim: form submits via prefilled WhatsApp deep link **and** attempts a Firestore write inside `try/catch`; the admin tab reads the collection when permitted and otherwise explains how to enable it. Nothing silently breaks. |
| Newsletter | New Express endpoint `/api/newsletter` (validation + append-only log on the server). No Firebase dependency. |
| Order totals | Unchanged: client sends line items, `/api/payments/verify` recomputes + HMAC-signs. UI change only. |

Deliverable: `docs/firestore-rules-addendum.md` with an exact, copy-pasteable patch adding `designRequests` (and optional `newsletterSubscribers`), plus a note that it is **optional** and must be deployed by you.

---

## 5. Information architecture & route map

New routes are additive; **every existing URL keeps working**.

```
/                          Home
/collections               Collections index (editorial)
/collections/:slug         Campaign page + listing (gold, bridal, diamond,
                           signature, heritage, everyday, bespoke)
/jewellery                 Jewellery landing (category grid + PLP)
/jewellery/:category       PLP filtered by rings|bangles|necklaces|earrings|bracelets|bridal-sets
/bridal                    Bridal campaign page
/bespoke                   Bespoke landing + design enquiry form
/services  (alias /features)  Four services, gold rates, process
/about  /contact           Editorial + map/contact
/search?q=                 Global search results
/wishlist                  Dedicated wishlist
/account  /checkout  /admin
/product/:slug             PDP
```
Router additions map unknown legacy paths to the nearest new route (e.g. `/features` → `services`) so no link rots.

---

## 6. Header & navigation spec (Phase 3)

**Three-layer header**
1. **Announcement bar** — 36 px desktop / 32 px mobile, charcoal background, ivory text, rotating 3 messages every 5 s with a 400 ms cross-fade, dismissible (`localStorage`). Messages: insured nationwide delivery · atelier appointments · live gold rate.
2. **Header** — desktop 84 px, shrinks to 64 px with solid ivory + hairline + shadow-lift after 24 px scroll (`useScrollTrigger`, rAF-throttled). On `/` it starts transparent with ivory text over the hero, then transitions. Mobile 60 px: menu button left, wordmark centre, bag right.
3. **Mega menu** — full-width panel anchored under the header (`position: fixed`, top = header height): 12-column grid → left rail of grouped links (2 columns), centre two editorial tiles pulled from `collections`, right column contact card (address, phone, WhatsApp, opening hours, `Book an Appointment`). Opens on **hover after 160 ms intent delay**, on click, and via keyboard (Enter/Space); closes on `Escape`, outside click, or focus-out. Animated: panel `clip-path`/opacity 320 ms, links stagger 40 ms. `aria-expanded`, `role="dialog"` where modal, focus restoration.
4. **Utilities** — Search (opens command-palette overlay), Account, Wishlist with count, Bag with count. Cart uses the existing drawer.
5. **Mobile navigation** — full-screen ivory drawer, 100 vh, staggered serif links, accordion sub-nav with 3:4 collection thumbnails, bottom utility row + contact block. Body scroll locked, swipe/`Escape` to close, focus trapped.

Nav taxonomy: **Jewellery** · **Collections** · **Bridal** · **Custom Design** · **Our Services** · **About Us** · **Contact** (+ utilities). Admin entry moves to the account menu and footer (no longer in the primary bar, which currently dilutes the luxury read).

---

## 7. Homepage blueprint (Phase 4) — 14 sections

| # | Section | Layout spec | Motion |
|---|---|---|---|
| 1 | Announcement bar | 36 px, rotating, dismissible | 400 ms cross-fade |
| 2 | Header | See §6 | shrink/recolour on scroll |
| 3 | **Hero** | 100 vh desktop (`min 720px`) / 88 vh mobile. Full-bleed image, `object-position` per breakpoint, dual gradient scrim. Eyebrow, 2-line serif display, single subline, `Explore Collection` (solid) + `Shop Now` (outline), scroll cue, live 22K rate micro-line | image scale 1.06 → 1 over 1.6 s; headline fade-up 700 ms staggered 90 ms |
| 4 | Brand introduction | Centred, max 640 px: eyebrow, serif headline, 3-line story, thin gold rule, signature | fade-up, viewport-once |
| 5 | Signature collections | Asymmetric 3-up: 1 tall (3:4) + 2 stacked (4:3), or 3 equal 3:4 at `lg`. Name, subtitle, `Explore` under each (hairline underline on hover) | image zoom 1.04/900 ms + caption rise |
| 6 | Featured products | 4-up desktop / 2-up mobile, 4:5 studio image, hover swap to second image, quick-view eye, wishlist heart, `Add to Bag` slide-up bar, name + purity + PKR. Uses existing cart/wishlist logic | hover crossfade 500 ms; card stagger 70 ms |
| 7 | Bridal campaign | Full-bleed 21:9 (desktop) campaign image with inset ivory copy panel (or 50/50 split), `Discover Bridal` | parallax-free clip reveal (`clip-path` inset 6% → 0) |
| 8 | Bespoke | Ivory panel, centred serif headline, 3-sentence story, 4 numbered process steps, `Start a Design Enquiry` (→ `/bespoke`) + WhatsApp secondary | steps stagger |
| 9 | Craftsmanship | 2-col: macro image (1:1) + 3 numbered pillars with hairline separators | image reveal from 1.08 scale |
| 10 | Our Services | 4 items, line icons (no filled cards), title + one-line description, arrow → `/services` | stagger |
| 11 | Store experience | 2-col: store photo collage (2 images + map) | copy panel: address, hours, phone, `Visit Us` + `Get Directions`; embedded Google Maps iframe (`https://www.google.com/maps?q=...&output=embed`, lazy) | fade |
| 12 | Instagram gallery | 6 tiles, square, hover overlay with handle and heart icon, links to Facebook (only verified social) | zoom 1.05 |
| 13 | Newsletter | Ivory → charcoal band, serif line, inline email + `Subscribe`, consent microcopy, success/error states | subtle |
| 14 | Premium footer | 4–5 columns on ivory: wordmark + tagline, Collections, Client Care, Maison, Contact + map link + payment marks; oversized watermark wordmark at 6 % opacity | — |

Admin affordances currently embedded in the homepage (edit pencils) move behind the admin session state into a single unobtrusive "Edit page" control, so public users never see dashboard chrome.

---

## 8. Listing pages (Phase 6)

**Campaign header** (per slug): full-bleed 21:9 banner (mobile 3:4), breadcrumb, serif title, narrative paragraph from `collection.description`, item count, optional WhatsApp appointment CTA.

**Toolbar** (sticky under header): sort select, result count, filter toggle (mobile: bottom sheet, desktop: left rail 260 px).

Filters: Collection · Category · Purity (24/22/21/18) · Price range (dual-handle slider, PKR, computed from `calculateProductPrice`) · Availability · "Clear all" chip row.

Grid: 3-up ≥1024, 2-up ≥640, 2-up mobile with tighter gutters; 4:5 images; hover → second image + quick view; 24 per page with `Load more` + skeleton cards (no jarring pagination).

**Quick view modal**: 2-col, gallery thumbs, name/SKU/price, purity & weight, size chips (rings), Add to Bag, `View full details`. Focus-trapped, `Escape`, background scroll lock.

**Global search overlay**: `⌘K`/`Ctrl+K` or icon; fuzzy match on name, SKU, category, purity, collection; grouped results with thumbnails; recent searches; `Enter` opens results page.

---

## 9. PDP spec (Phase 6)

- Sticky media column: 1 large image + thumbnail rail (desktop); mobile = snap carousel with dots. Hover/drag loupe zoom (retains existing `isZoomed`/`zoomOrigin` behaviour, upgraded), full-screen lightbox on click.
- Right rail: collection eyebrow → serif name → SKU + rating → price (with `Price on Request` path) → expandable price breakdown (gold value, making, stones) → specs grid (purity, weight, making charge, stones, finish, hallmark) → availability → ring size chips + `View Size Chart` modal (only when `category === 'rings'`) → delivery estimate → `Add to Bag` · `Buy Now` · `WhatsApp Enquiry` → accordions (Description, Craftsmanship & Care, Delivery & Returns, Certification) → trust strip.
- Sticky mobile action bar (appears after the main CTA scrolls out): price + Add to Bag.
- Related products (3-up) and recently viewed.
- Reviews block preserved, restyled as editorial quotes with stars.

---

## 10. Cart, checkout, account, admin (Phases 9–10)

- **Cart drawer**: 480 px, ivory, square edges, serif header, free-shipping progress bar, line items with hairline separators, coupon field (logic untouched), totals, `Proceed to Checkout`, WhatsApp fallback retained. Slide-in 380 ms + scrim fade.
- **Checkout**: 2-column (form 7 / summary 5), numbered steps, payment method radio cards, sticky summary, all validation and `/api/payments/verify` payloads untouched. Success screen with order number and tracking link.
- **Account**: sidebar tabs (Profile, Orders + tracking timeline, Wishlist, Addresses, Saved Payments), existing handlers unchanged.
- **Admin**: new shell — fixed left sidebar (icon + label, collapsible), top bar with store status and sign-out, ivory canvas, white cards with hairlines, sticky table headers, drawer-based forms. Tabs preserved: Products, Gold Rates & Shipping, Collections, Homepage & Images, Orders, Customers, Payments & Coupons. **Added:** Design Requests and Homepage Banners (both read existing/permitted data). No handler or write path is rewritten.

---

## 11. Assets — the one real blocker

No logo file exists in the repo. The 14-section homepage also needs ~18–22 images versus the 6 present.

**Proposed:** (a) I build an original typographic wordmark — Cormorant-derived `ASHRAF JEWELLERS` with a fine-ruled monogram `AJ` — used in header/footer, plus favicon/OG image; (b) I generate an original editorial image set matching the brand palette and palette-consistent photography direction, clearly isolated in `src/assets/images/editorial/` and swappable one-for-one from the admin dashboard. If you have the real logo and store/interior photography, drop them in and I will wire them instead.

---

## 12. Motion system (Phase 7)

`src/lib/motion.ts` exports shared variants; a `<Reveal>` primitive wraps viewport-once fade-ups. `MotionConfig reducedMotion="user"` stays global, and CSS transitions gain a `@media (prefers-reduced-motion: reduce)` guard so nothing animates for those users.

| Token | Value |
|---|---|
| Easing | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Micro (hover, chips) | 180–220 ms |
| Reveal (fade-up 16 px) | 520 ms, stagger 60 ms |
| Hero / campaign | 700–900 ms |
| Image hover zoom | 1.00 → 1.04, 900 ms ease-out |
| Page transition | 300 ms opacity + 8 px y |
| Cart drawer | 380 ms slide + 250 ms scrim |

No scroll-jacking, no parallax on touch, no animation on elements above the fold except the hero reveal; all transforms/opacity only (compositor-safe).

---

## 13. Mobile & responsive (Phase 8)

Test widths: **390, 430, 768, 1024, 1280, 1536**. Requirements: zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth` asserted per route), 44 px minimum targets, `env(safe-area-inset-bottom)` on sticky bars, `clamp()` typography ramps, full-screen menu, 2-up grids, swipeable galleries, sticky PDP add-to-cart, and iOS-safe drawer scrolling.

---

## 14. Eight implementation stages

Each stage ends with: `npx tsc --noEmit` · `npm run build` · route sweep on the dev server at 390/768/1440 · no regression in cart/wishlist/auth/admin flows. I will not proceed to the next stage on a red build.

| Stage | Scope | Files |
|---|---|---|
| **1. Foundation + Header + Homepage** | Tokens, type scale, buttons, wordmark, announcement bar, header + mega menu, mobile drawer, all 14 home sections, footer, global search overlay | `index.css`, `index.html`, `App.tsx`, new `components/layout/*`, `components/home/*`, `lib/motion.ts` |
| **2. Collections + PLPs** | Collection campaign pages, filters (collection/category/purity/price/availability), sort, load-more + skeletons, product card, quick view | `pages/CollectionsPage.tsx` split into `components/plp/*`, new `pages/JewelleryPage.tsx`, `BridalPage.tsx` |
| **3. PDP** | Gallery + lightbox, zoom, size selector + chart, spec breakdown, accordions, sticky mobile bar, related | `pages/ProductDetailPage.tsx`, `components/pdp/*` |
| **4. Cart & checkout** | Drawer rebuild, checkout 2-col, summary, success screen — logic untouched | `components/CartDrawer.tsx`, `pages/CheckoutPage.tsx` |
| **5. Account & wishlist** | Account shell, order tracking, wishlist page + route | `pages/AccountPage.tsx`, new `pages/WishlistPage.tsx`, `router.ts` |
| **6. Admin** | Admin shell, all 7 tabs restyled, Design Requests + Banners tabs, optional rules addendum | `pages/AdminPage.tsx` (modularised), `docs/firestore-rules-addendum.md` |
| **7. Mobile + motion polish** | Breakpoint sweep, reduced-motion, skeletons, page transitions, overflow audit | cross-cutting |
| **8. QA & performance** | Lighthouse-style audit, image lazy/decoding, bundle check, a11y pass (focus rings, labels, contrast), final regression | cross-cutting, `docs/qa-report.md` |

**Testing honesty note:** I will verify build, types, routing, UI states, responsive behaviour, and read paths against your live Firestore. I will **not** place real orders or mutate production data while testing; order creation will be verified by code-trace + a guarded dry run rather than by writing to your live database.

---

## 15. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Logo + photography not supplied | Hero and header look unfinished | Original wordmark + generated editorial set, swappable in minutes |
| Deployed rules vs. repo rules divergence | New admin features could fail in production | Everything ships compatible with today's deployed rules; extensions optional and documented |
| Base64 images inside Firestore docs | Slow lists, ~1 MB/doc ceiling | Keep existing compression; lazy-load; recommend a Storage migration as separate future work |
| Reference interactions unverified | Risk of "inventing" hover/timing behaviour | Stated explicitly; I reproduce observable structure and use a coherent premium motion system, and will match screenshots you provide |
| Deep restyle of 20 files | Visual regressions | Token-first refactor, stage-by-stage build gates, per-stage route sweep |

---

## 16. Decisions I need from you

1. **Logo** — do you have the official Ashraf Jewellers logo file, or should I create an original wordmark/monogram? (No logo asset exists in the repo today.)
2. **Photography** — supply your own store/product shoots, or should I generate an original editorial set now and you swap later?
3. **Design requests storage** — accept the interim WhatsApp + best-effort Firestore write (works today, no deploy), or should I also prepare the `designRequests` rules patch for you to deploy and get full admin inbox storage?
4. **Go-ahead** — confirm and I start **Stage 1** (foundation + header + homepage) immediately, or adjust anything above first.

---

## Appendix A — Stage 1 delivery notes

**Delivered**
- Design token layer (`src/index.css`): ivory/white/champagne/antique/charcoal/soft-grey/hairline, house easing, editorial primitives (`.container-editorial`, `.eyebrow`, `.display-xl|lg|md`, `.btn`, `.chip`, `.field`, `.link-line`, skeletons, reduced-motion guard).
- Brand layer: `src/lib/brand.ts` with automatic logo pickup from `src/assets/brand/`, announcement copy, and business constants.
- Image layer: `src/lib/images.ts` — 10 original editorial photographs plus a resolver that keeps legacy `/src/assets/...` Firestore paths working in production.
- Header system: announcement bar (rotating, dismissible, collapses on scroll), sticky header (transparent over hero → solid ivory), hover-intent mega menu with editorial tiles + contact card, full-screen mobile drawer with accordions, global search overlay (`⌘K` / `Ctrl+K`) with recents.
- Homepage: hero, live gold-rate strip, brand introduction, signature collections, featured products (hover image swap, quick view, wishlist, add-to-bag), bridal campaign, bespoke commission story, craftsmanship, services, store experience with Google Maps, social gallery, newsletter, premium footer.
- Newsletter endpoint `POST /api/newsletter` (validated, append-only log in `data/`, git-ignored).
- Palette harmonisation of transitional screens (collections, PDP, cart, checkout, account, admin) so nothing looks off-brand while their stage lands.
- `?q=` deep links from global search into the catalogue; Vite `allowedHosts` fixed so the preview host loads.

**Known follow-ups (by stage)**
- Stage 2: `/jewellery`, `/bespoke` routes; campaign collection pages; purity/price filters; skeletons; wishlist route.
- Stage 3: PDP gallery/lightbox, size selector + chart, sticky mobile CTA.
- Stage 4–6: cart/checkout/account/admin shells.
- Social tiles currently reuse the editorial set (image-generation limit reached this turn).

---

## Appendix B — Official logo integration

The supplied `AJ LOGO.pdf` is a pure-vector single-colour artwork (18 filled paths, gold `#e8b66d`, A4). It was processed into a reusable brand system with **no change to the mark's geometry**:

| Step | Detail |
|---|---|
| Vector extraction | Path commands (752 cubic + 44 line segments) rebuilt from the PDF drawings and re-verified by replaying them into a fresh PDF and rasterising at 150 dpi against the source render — identical output |
| Trimming | Whitespace cropped to ink bounds per lockup (`266.64 × 187.9`), wordmark (`263.64 × 30.75`), monogram (`151.44 × 145.41`) |
| Colour | Normalised from the PDF's `#e8b66d` to the brand palette: **antique `#A9823F`** on ivory/white, **champagne `#C6A15B`** on charcoal |
| Outputs | `src/assets/brand/logo-{lockup,wordmark,monogram}{,-champagne}.svg` (single path each, 1.5–32 KB) |
| Icons | `public/favicon.svg` (charcoal tile + champagne monogram), `public/favicon-32.png`, `public/apple-touch-icon.png` |
| Social card | `public/og-image.png` (1200 × 630) — lockup, tagline and showroom line, wired into `og:image` / `twitter:image` |

Usage rules applied in code (`src/components/brand/BrandMark.tsx`):

- **wordmark** in the header and mobile drawer (`h-13 → h-17`, 8.58:1) so the name always reads at small sizes;
- **lockup** in the footer (`h-64 → h-84`) where the monogram earns its space;
- **monogram** as the seal closing, the brand-introduction signature and the favicon.

Swapping tone or colour is a single-file change in `src/lib/brand.ts`.

## Appendix C — Stage 2 delivery notes (collections, demo catalogue, shop-by-form)

**Routes added / repointed**

| Route | Page | Notes |
|---|---|---|
| `/collections` | Chapter index | Seven editorial chapters, Firestore overrides merged over the defaults |
| `/collections/:slug` | Campaign page | Hero → story → lookbook → filtered grid → appointment band → other chapters |
| `/jewellery` | Shop by form | Six category tiles, purity shortcuts, full catalogue with filters |
| `/jewellery/:category` | Category listing | `rings · bangles · necklaces · earrings · bracelets · bridal-sets` |
| `/bespoke` | Alias | Renders the bespoke chapter (consultation-led, no grid) |

`/collections/gold` and `/collections/bridal?category=…` links from earlier stages still resolve.

**Chapters vs. collections (no rules change).** Products keep their canonical
`collectionSlug` of `gold | bridal | diamond`. Editorial chapters are *derived* in
`src/lib/collections.ts` from attributes the admin already edits:

| Chapter | Membership rule |
|---|---|
| Signature | `isFeatured && collectionSlug !== 'bridal'` |
| Bridal / Gold / Diamond | `collectionSlug` match |
| Heritage | `bridal` with `weightGrams ≥ 25` |
| Everyday | `gold` with `weightGrams ≤ 12` |
| Bespoke | appointment-only, no product grid |

`DEFAULT_COLLECTIONS` now seeds seven chapter documents (`signature, bridal, diamond, gold,
heritage, everyday, bespoke`) so the header, mega menu and footer can render them. Seeding of
collections was split from product seeding (`hasRemoteCollections`) so an existing catalogue still
receives the new chapter documents; nothing in `firestore.rules` was modified.

**Demo catalogue.** `DEFAULT_PRODUCTS` grew from 8 to **27 pieces** (11 gold, 8 bridal, 8 diamond;
7 featured, 3 price-on-request, 1 sold out) using eight new original studio images in
`src/assets/images/editorial/`. SKUs continue the `AJ-{GLD|BRD|DMD}-1xx` pattern and every field was
validated against the deployed `isValidProduct` / `isValidCollection` predicates (length limits,
SKU/slug regexes, enum values, image counts).

**Populating an existing store.** An empty Firestore still seeds automatically on admin sign-in.
For a store that already holds a catalogue, the admin **Products** tab now carries a *Demo catalogue*
card that imports only the missing demo documents (never overwrites existing pieces) and reports how
many pieces/chapters were added. Note that imported demo rows reference the imagery bundled with the
current build (`/assets/…`), so replacing them with uploaded photography is a Stage 6 task.

**Listing system** (`src/components/plp/`)

- `ProductListing` — filter state, sort (`curated · price asc/desc · weight`), 12-per-page “load
  more”, deep links via `?category&purity&price&availability&q`, live result counts;
- `FilterPanel` — chapter, category, purity (24K/22K/21K/18K/Diamond-18K), four price bands,
  availability; identical panel in the mobile bottom sheet;
- `ProductGrid` — skeleton loading, editorial empty state with WhatsApp fallback, quick view.

Price filtering uses the same `calculateProductPrice()` as the PDP, so bands stay true to the live
gold rate; price-on-request pieces remain visible in every band by design.

## Appendix D — Stage 3 delivery notes (product detail page)

**Structure** (`src/components/pdp/`)

| Component | Responsibility |
|---|---|
| `ProductGallery` | Desktop thumb rail + hover magnifier (1.85×, pointer-tracked) + full-screen lightbox; mobile native snap carousel with dots and counter |
| `PriceBreakdown` | Ledger of net weight, atelier rate, gold value, making charges, stone setting, total (fixed-price and on-request paths included) |
| `RingSizeSelector` + `RingSizeChartModal` | Sizes 10–24, indicative chart (inside Ø, circumference, UK equivalent), shown only for `category === 'rings'` |
| `Disclosure` | Native `<details>` accordions (keyboard-free a11y) with a CSS `+ / −` swap |
| `TrustStrip` | Hallmark · insured delivery · 7-day exchange · Shadman atelier |
| `RecentlyViewed` | Four-up rail from `localStorage` (`ashraf_jewellers_recently_viewed_v1`), silently disabled when storage is unavailable |
| `StickyBuyBar` | Mobile-only bar that slides in once the main CTA leaves the viewport (IntersectionObserver) — price, WhatsApp, Add to bag |

**Page composition** — breadcrumb + admin edit → sticky gallery / purchase rail (chapter eyebrow, name,
rating anchor, availability dot, price, description, spec grid, ring size, delivery + shipping, CTAs,
trust strip, four accordions) → reviews (form + published quotes, unchanged Firestore transaction
logic) → companion pieces (reuses `ProductCard`) → recently viewed.

**Honest caveat — ring size.** The size choice is stored in component state and appended to the
WhatsApp enquiry, but it is **not** written into the cart or order: `CartItem` / `OrderItem` have no
size field and the deployed rules validate their exact keys. Persisting size needs a schema + rules
change, which is documented rather than assumed. Buyers are told the fit is confirmed at the atelier.

Everything else reuses the existing code paths: `addToCart`, `onBuyNow`, wishlist toggle, review
`runTransaction`, admin review deletion and `calculateProductPrice`. No new Firestore writes.

## Appendix E — Stage 4 delivery notes (cart drawer & checkout)

**Cart drawer** (`components/CartDrawer.tsx`)

- Always mounted in `AnimatePresence`: 250 ms scrim fade + 380 ms 480 px slide-in, ivory panel with square edges and a serif header.
- Complimentary-delivery progress bar driven by `settings.shippingThreshold`, line items on hairline
  separators (image, SKU/purity/weight, square quantity stepper, remove), coupon field and totals
  ledger unchanged, `Proceed to checkout` + WhatsApp fallback.
- `Escape` closes, background scroll locks, focus moves to the close button and Tab is trapped
  inside the panel. Product thumbnails resolve through `resolveImage()` (fixes legacy paths).
- Empty state now routes to `/jewellery` through a new `onBrowse` prop.

**Checkout** (`pages/CheckoutPage.tsx`)

- Numbered 01 → 02 → 03 layout: contact/delivery (labelled fields), payment radio cards with custom
  indicators and keyboard focus rings, sticky summary with line items, ledger, error slot and submit.
- Success screen: order number in a framed tracking block, three "what happens next" steps, and
  Track order / WhatsApp / Continue shopping actions.
- **Zero change to the order path:** same `/api/payments/verify` payload, same `writeBatch` order and
  item documents, same `saveCustomerProfile`, `clearCart`, coupon state and saved-payment
  auto-apply effects. Only presentation, labels and layout moved.

Build gate: `tsc --noEmit` clean, production build ~0.9 s, `/checkout` and drawer modules transform
cleanly on the dev server. Orders were not placed against the live database during verification.

## Appendix F — Stage 5 delivery notes (account & wishlist)

**Account shell** (`pages/AccountPage.tsx`)

- Editorial header (eyebrow, serif name, email) with Owner console and Sign out actions.
- Sticky left rail on desktop (orders, wishlist, delivery addresses, payment methods, profile with
  live counts) and horizontally scrolling chips on mobile.
- **Orders**: search by number, bordered order cards with a vertical five-step tracking timeline
  (placed → confirmed → crafting → dispatched → delivered), payment/status line, receipt expansion
  that still lazy-loads `orders/{id}/items`, and cancel for placed/confirmed orders.
- **Address book**: labelled recipient/phone/city/address/postal form bound to the existing
  `saveCustomerProfile` call — no schema change.
- **Payment preferences**: restyled form, saved list with default badge, set-default/edit/delete,
  and the store's accepted methods read from settings.
- **Profile**: display name + read-only Google email, save, and a default-delivery summary that
  jumps to the address book.

**Wishlist route** (`/wishlist`, new `pages/WishlistPage.tsx`)

- Reads the existing `users/{uid}/wishlist` subscription through `wishlistIds`; guests get a
  sign-in panel (matching `toggleWishlist`'s behaviour), signed-in users with nothing saved get an
  empty state.
- Grid uses the shared `ProductCard` (hover second image, wishlist toggle, add to bag) with a
  "ask about these pieces" WhatsApp handoff that lists names and SKUs.
- Header heart (desktop) and the mobile drawer's wishlist tab now point here; footer wishlist link
  updated; `/saved` aliases to `/wishlist`.

No Firestore writes, rules or handlers were added — every mutation goes through the existing
`saveCustomerProfile`, `updateDoc`, `writeBatch` and `deleteDoc` paths.

## Appendix G — Stage 6 delivery notes (admin studio)

**Shell** (`pages/AdminPage.tsx`)

- The storefront header and footer are no longer rendered on `/admin` (`App.tsx`), so the console is
  a full-height workspace instead of a page inside the shop.
- Fixed 248 px ivory sidebar: wordmark block, seven section links with charcoal active state, owner
  email, Sign out, View storefront. Below `lg` the sections become a horizontally scrolling chip row
  under a slim top bar.
- Top bar carries the current section, a live **22K gold-rate chip**, the last status notice and a
  mobile sign-out.
- Login gate rebuilt: private-studio panel with owner-email guidance, Google sign-in / account
  switch, error slot, sign-out truthfulness and a storefront link.

**Content harmonisation without rewriting handlers.** All seven tab bodies, forms and write paths are
untouched. A scoped layer in `index.css` (`.admin-shell`) squares every `rounded-*` surface, input,
select and textarea, and normalises scrollbars, so the legacy cards read as editorial panels instead
of 24 px-rounded SaaS tiles. Typography, hairlines and the champagne accent already matched the
palette.

**Tabs preserved:** Products & stock (including the demo-catalogue importer), Gold rates & shipping,
Collections, Homepage & images, Orders, Customers, Payments & coupons.

**Not added, by design:** *Design Requests* and *Homepage Banners* would need collections and rules
that do not exist in the deployed ruleset, so they are specified in
`docs/firestore-rules-addendum.md` instead of being faked. The same document covers persisting ring
size on order items.

Build gate: `tsc --noEmit` clean, production build ~0.9 s, `/admin` module transforms cleanly.
Admin write paths were not exercised against the live database.

## Appendix H — Stage 7 delivery notes (mobile, motion, consistency)

**Motion & accessibility**

- `MotionConfig reducedMotion="user"` already wraps the app; the CSS layer adds a
  `prefers-reduced-motion` guard that neutralises transitions, animations, smooth scrolling and the
  hover zoom, plus a `@media (hover: none)` guard so a tap never leaves an image stuck zoomed.
- `:focus-visible` shows a champagne 1px ring with a 3px offset on every interactive element.

**Touch & viewport**

- `.chip` grows to 38 px below 640 px so filter and category chips clear the 44 px comfort target in
  practice without changing the desktop rhythm.
- Cart drawer footer respects `env(safe-area-inset-bottom)`; the PDP sticky bar already did.
- `body` keeps `overflow-x: hidden` and now caps at `100vw`, so a single miscalculated child can no
  longer introduce a horizontal scroll. Hero heights use `svh`, not `vh`.
- MobileMenu locks background scroll and closes on Escape (it previously did neither).

**Images**

- All 19 `<img>` tags that lacked them now carry `loading="lazy"` + `decoding="async"`; hero and
  gallery lead images keep `fetchPriority="high"`/eager. BrandMark loads eagerly (it is above the
  fold in the header).

**Consistency sweep (the real gap)**

Two nav-linked pages were still in the pre-Stage-1 card language, so they were rebuilt rather than
patched:

- **`/services`** — editorial intro with craft/store imagery and a numbers ledger, the four services
  as alternating hairline rows (image + copy + WhatsApp enquiry), and the valuation estimator moved
  onto the same ledger language: purity **chips**, a grams field, gold value / making / total rows,
  live atelier rates grid, admin "edit rates" link, and a WhatsApp handoff pre-filled with the
  estimate.
- **`/about`** and **`/contact`** — now two distinct pages instead of one duplicated layout:
  `/about` carries the story (hero, paragraphs, pull quote, mission/vision/promise ledger, collection
  tiles, commitments as disclosures) and `/contact` is a genuine visit page (address/phone/hours
  ledger, atelier photograph, "how a visit works", service shortcuts, map/call/WhatsApp actions).
  Business content still comes from `BUSINESS_PROFILE`, so nothing was retyped in two places.

Build gate: `tsc --noEmit` clean, production build ~0.9 s, and an eleven-route sweep
(`/ /about /contact /services /jewellery /collections/bridal /product/:slug /wishlist /account
/checkout /admin`) all return 200.

## Appendix I — Stage 8 delivery notes (QA & performance)

Full results live in **`docs/qa-report.md`**. Summary:

- **Code splitting**: route-level `React.lazy` plus vendor chunking. Entry chunk fell from
  1.21 MB / 351 kB gzip to **110 kB / 29 kB gzip**, with `vendor-react`, `vendor-firebase`,
  `vendor-motion` and `vendor` cached separately, and per-route chunks (Admin 53 kB, PDP 38 kB,
  Account 24 kB, Checkout 22 kB) fetched only on visit.
- **Images**: six legacy photographs re-encoded 4.3 MB → 626 kB with no dimension change; every
  image now has an alt, lazy loading and async decoding.
- **Contrast**: `softgrey` darkened to `#6E6961` (≈5.1:1 on ivory) and footer fine print raised from
  40 % to 55 % ivory.
- **Audits run**: 0 missing alts, 0 unlabelled icon buttons, one `h1` per rendered page, dialogs with
  role/`aria-modal`/Escape/scroll lock, reduced-motion and touch guards in place.
- **Dead code**: removed the three unused pre-Stage-1 components.

The report states plainly which flows were verified by code trace (orders, account, wishlist, admin
writes, coupons) and which need the owner in a signed-in browser.
