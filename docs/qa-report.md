# QA & performance report — Ashraf Jewellers storefront

_Stage 8 of `docs/ui-ux-recreation-plan.md`. Measured on the sandbox build (Vite / rolldown, production mode)._

## 1. Build health

| Check | Result |
|---|---|
| `npx tsc --noEmit` | clean (no errors, strict + no-unused-locals) |
| `npm run build` | success, ~0.7 s |
| Route sweep (dev server) | `/ /about /contact /services /jewellery /collections /collections/bridal /product/:slug /wishlist /account /checkout /admin` → all **200** |

## 2. JavaScript weight

Route-level `React.lazy` + vendor chunking (`vite.config.ts`) replaced the single bundle.

| Chunk | Raw | Gzip | Loaded when |
|---|---|---|---|
| `index` (app shell) | 110.5 kB | 28.9 kB | always |
| `vendor-react` | 222.4 kB | 70.4 kB | always, cached |
| `vendor-firebase` | 420.3 kB | 125.0 kB | always, cached (storefront boots listeners) |
| `vendor-motion` | 133.4 kB | 43.7 kB | always, cached |
| `vendor` (lucide et al.) | 153.0 kB | 47.3 kB | always, cached |
| `AdminPage` | 52.7 kB | 11.6 kB | `/admin` only |
| `ProductDetailPage` | 38.1 kB | 10.9 kB | a product only |
| `AccountPage` | 24.0 kB | 5.9 kB | `/account` only |
| `CheckoutPage` | 22.3 kB | 6.7 kB | `/checkout` only |
| `CollectionsPage` | 14.9 kB | 4.2 kB | a chapter only |
| `ProductListing` | 13.5 kB | 4.4 kB | listing routes |
| `AboutPage` / `FeaturesPage` / `JewelleryPage` / `WishlistPage` | 12.1 / 9.5 / 6.2 / 4.0 kB | 3.2 / 2.7 / 1.9 / 1.5 kB | their route only |
| CSS | 82.9 kB | 14.1 kB | always |

**Honest reading:** a first homepage visit still transfers ≈ 315 kB gzip of JavaScript, because the
Firebase SDK is required at boot for settings, catalogue and auth listeners. What changed is that no
other page's code is downloaded until it is visited (admin is 52 kB of code that a shopper never
fetches), the vendor files are cached across visits, and the shell paints while they stream.

Further reduction would need one of: deferring Firestore listeners until after first paint, dropping
the motion library for CSS transitions, or replacing the realtime SDK with REST reads — each a
product decision, not a polish step.

## 3. Images

- The six legacy photographs referenced by pre-Stage-1 Firestore documents were re-encoded
  (Pillow, quality 78, progressive, ≤1600 px): **4.3 MB → 626 kB** (−85 %), dimensions unchanged.
- All 18 editorial images total ≈ 2.8 MB and are lazy-loaded below the fold.
- `<img>` audit: **0** missing `alt`, **0** empty `alt` without `aria-hidden`, **0** icon-only
  buttons without `aria-label`.
- All 19 previously unadorned images now carry `loading="lazy"` + `decoding="async"`; hero and
  gallery leads keep eager/high fetch priority.

## 4. Accessibility

| Item | Status |
|---|---|
| Contrast token `softgrey` | **#6E6961** on ivory ≈ **5.1:1** (was #89847D ≈ 3.5:1, below AA) |
| Footer fine print | ivory opacity raised 40 % → 55 % (≈ 4.6:1 on charcoal) |
| Focus visible | champagne 1px ring, 3px offset, on every interactive element |
| Reduced motion | `MotionConfig reducedMotion="user"` + CSS guard that neutralises transitions, animations, smooth scroll and hover zoom |
| Touch | chips 38 px below 640 px; hover-only reveals gated behind `lg:`; `@media (hover: none)` cancels stuck zooms |
| Dialogs | cart drawer, mobile menu, ring-size chart and gallery lightbox: `role="dialog"`, `aria-modal`, Escape to close, background scroll lock; cart also traps Tab |
| Headings | exactly one rendered `h1` per page (branch alternates verified in About, Collections, PDP, Jewellery, Checkout, Admin) |
| Forms | visible labels on checkout, account and PDP review form; radio cards keep native inputs with a focus ring |

## 5. Verified by code trace, not by clicking

I cannot sign into Google or write to the live database from the sandbox, so these are verified by
inspecting the code path and types, **not** by exercising them:

- Order placement (`/api/payments/verify` → `writeBatch` → `saveCustomerProfile` → `clearCart`).
- Account panels: order timeline, receipt expansion, cancel, payment preference CRUD, address save.
- Wishlist subscription and toggle.
- Admin writes: product save, stock adjust, settings publish, collection save, demo import.
- Coupon validation (Firestore read with local fallback).

## 6. Not verifiable here — needs your eyes

- Real rendering at 390 / 768 / 1440 px (no browser automation in this sandbox).
- Lighthouse / Core Web Vitals on your host.
- Payment gateway behaviour and any SMS/email side effects.
- Whether your live Firestore holds pre-Stage-1 documents whose stored image paths depend on the
  legacy mapping.

## 7. Open items before handover

1. **Newsletter test row** — delete the `test@example.com` entry in `data/newsletter.jsonl`.
2. **Rules addendum** — `docs/firestore-rules-addendum.md` covers design requests, banners and
   persisting ring size; nothing there is deployed.
3. **Admin product photography** — imported demo pieces reference images bundled with the build
   (`/assets/…`). If you rebuild with different art, re-import or replace those URLs from the admin.
4. **Unused legacy components removed** (`HeroSection`, `CollectionsSection`, `FeaturesSection`) —
   they were dead code from the pre-Stage-1 design.
5. **Size on orders** — remains a documented gap, not a silent one.
