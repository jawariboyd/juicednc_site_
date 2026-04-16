# Multi-Vendor Marketplace — Feasibility & Architecture Plan

## Context

Juiced! runs a physical store that hosts vendor products. The client wants to extend that same model online: let vendors list products on juicednc.com, handle their own shipping, and have both the vendor and the store get paid per sale.

This is an **exploratory** plan (not an immediate build). Target scale: 50+ vendors. Payment split strategy TBD. Vendor pages planned in phases (attribution first, full branded pages later).

**Critical finding from code exploration:** the current site is informational-only. There is no WooCommerce integration, no cart, no checkout, no products (only herbs + menu items as content). CLAUDE.md references these as future state, but none are live. So multi-vendor can't be added to an existing store — the store itself has to exist first.

## Prerequisites (must happen before marketplace work)

A single-vendor e-commerce foundation must be in place first:
- WooCommerce activated on `cms.juicednc.com`
- WooGraphQL plugin installed (exposes Woo data via GraphQL)
- Product CPT, pricing, inventory, SKUs
- Cart system on Next.js (src/context/CartContext.tsx is referenced in CLAUDE.md but doesn't exist yet)
- Checkout — either WooCommerce hosted or Stripe Checkout redirect
- Order confirmation + email infrastructure

Roughly 2-4 weeks of work on its own, depending on design polish.

## Recommended Architecture

**Stack:** WooCommerce (on Hostinger) + Dokan multi-vendor plugin + Stripe Connect for payments + Next.js frontend consuming WooGraphQL.

**Why Dokan:**
- Most mature WooCommerce multi-vendor plugin, handles 50+ vendors cleanly
- Built-in vendor dashboards (WordPress admin area)
- Commission tracking per product or per vendor
- Shipping per vendor (each vendor sets their own rates)
- Free tier covers basic marketplace; Pro (~$149/yr) adds Stripe Connect auto-split, advanced vendor pages, vendor staff accounts

**Alternatives considered:**
- **WCFM Marketplace** — free, more features out of the box, less polished
- **Custom build** — not worth it at 50+ vendor scale; plugin handles vendor CRUD, commissions, payouts that'd take months to build
- **Shopify + Collective** — would mean abandoning WP/Next.js architecture

## Payment Split — Two Viable Paths

### Path A: Stripe Connect (automated, recommended for 50+ vendors)
Each vendor creates a Stripe account (KYC verification). At checkout, Stripe splits the charge: vendor receives their share instantly, store retains commission. Dokan Pro has native Stripe Connect integration.

- **Pros:** No manual payouts, clean bookkeeping, vendors get paid fast
- **Cons:** Each vendor must complete Stripe KYC (onboarding friction), higher setup complexity, Stripe fees apply per split

### Path B: Store-collect + scheduled payouts (manual)
Store collects all payments. Dokan tracks what each vendor is owed. Admin runs payouts weekly/monthly via PayPal, ACH, or manual wire.

- **Pros:** Simple start, no vendor KYC needed day one, store controls cash flow
- **Cons:** Admin burden grows with vendor count (50+ gets painful), payout timing friction for vendors, 1099 tax reporting on the store

**Recommendation at 50+ scale:** Stripe Connect. Manual payouts at that scale is a part-time admin job.

## Vendor Pages — Phased Approach

### Phase 1: Attribution only
- Each product page shows "Sold by [Vendor Name]" with a small tag/link
- Vendor name surfaces on ProductCard
- No dedicated vendor page yet — link goes to filtered shop view (`/shop?vendor=plant-mama`)
- Low effort, ships with the marketplace MVP

### Phase 2: Full branded vendor pages
- Route: `/vendor/[slug]` (new dynamic route in `src/app/vendor/[slug]/page.tsx`)
- Vendor logo, bio, banner, product grid
- Fetched via WooGraphQL (Dokan exposes vendor data through custom GraphQL extensions — may need a small custom resolver)
- SSG + ISR like the herbs pages

## Next.js Frontend Changes (Phase 1, once prerequisites exist)

1. **`src/lib/queries/products.ts`** — create (doesn't exist yet). Add `vendor` field to product queries.
2. **`src/types/product.ts`** — create. Include `Vendor` type alongside `Product`.
3. **`src/app/shop/page.tsx`** — create. Product grid with vendor filter support via `?vendor=slug`.
4. **`src/components/shop/ProductCard.tsx`** — create. Show vendor attribution.
5. **`src/context/CartContext.tsx`** — create. Multi-vendor carts are still single-cart at checkout; Woo handles splitting.
6. **`next.config.ts`** — add any vendor image CDN hosts to `images.remotePatterns`.

Existing patterns to reuse:
- Apollo server client setup: `src/lib/apollo/client.ts`
- ISR pattern: `src/app/herbs/[slug]/page.tsx` (`revalidate`, `generateStaticParams`)
- Filter bar pattern: `src/components/herbs/HerbFilterBar.tsx` (client component with URL params)

## Work Effort Estimate (rough)

| Phase | Scope | Est. effort |
|---|---|---|
| Prerequisites | WooCommerce + cart + checkout + single-vendor products | 2-4 weeks |
| Marketplace Phase 1 | Dokan install, vendor onboarding flow, attribution on products, Stripe Connect | 3-4 weeks |
| Marketplace Phase 2 | Vendor pages, vendor dashboard polish, reviews per vendor | 2-3 weeks |
| Ops setup | Vendor agreements, tax docs, payout cadence, support flow | 1-2 weeks (client-side) |

**Total:** ~8-13 weeks of dev work end-to-end, plus operational setup.

## Open Questions for Client

Before committing to a build, the client should decide:
1. Commission rate? (typical: 10-25% of product price)
2. Who handles customer support — store, vendor, or shared?
3. Return policy — set by store or vendor?
4. Vendor approval — open signup or curated/invite-only?
5. Shipping — each vendor ships directly, or store acts as fulfillment hub?

## Verification (once built)

End-to-end marketplace test:
1. Admin creates vendor account in WP admin → vendor receives invite email
2. Vendor completes Stripe Connect onboarding
3. Vendor uploads product via vendor dashboard
4. Customer visits juicednc.com/shop → filters by vendor → adds product to cart
5. Checkout completes → Stripe splits payment (vendor gets X%, store gets commission)
6. Vendor sees order in their dashboard → ships it → marks fulfilled
7. Customer receives tracking email
