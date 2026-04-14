# Juiced! — Enterprise Frontend Structure Plan

## Context
The project has a solid Next.js 15 App Router foundation (Apollo, queries, types) but is missing the entire component architecture, all pages beyond the homepage, cart state, SEO, and error/loading states. This plan scaffolds the full enterprise-grade structure matching the architecture outlined in `silly-tumbling-nygaard.md`.

---

## Critical Pre-Requisites (Fix First)

### 1. Apollo server client cache fix
**File:** `src/lib/apollo/client.ts:17`
- Remove `fetchOptions: { cache: "no-store" }` from the global `HttpLink`
- This is blocking ISR — it bypasses Next.js's fetch instrumentation
- For cart mutations (which need no-store), pass `context: { fetchOptions: { cache: 'no-store' } }` per-request instead

### 2. Apollo client wrapper — session token capture
**File:** `src/lib/apollo/wrapper.tsx`
- Add an `ApolloLink` afterware that reads the `woocommerce-session` response header and calls `setCartSession()` from `cart-session.ts`
- Required for the guest cart to persist across page navigations

---

## Final Directory Tree (files to create)

```
src/
├── app/
│   ├── layout.tsx                   (modify — add CartProvider, Header, Footer, CartDrawer; expand metadata)
│   ├── page.tsx                     (modify — replace inline grid with <ProductGrid>)
│   ├── shop/
│   │   ├── page.tsx                 (new — SERVER, parallel fetch products + categories, ISR 60s)
│   │   ├── loading.tsx              (new — 12 skeleton product cards)
│   │   └── error.tsx                (new — CLIENT, retry button)
│   ├── product/[slug]/
│   │   ├── page.tsx                 (new — SERVER, SSG + ISR 60s, generateStaticParams, generateMetadata)
│   │   ├── loading.tsx              (new — two-column skeleton)
│   │   └── not-found.tsx            (new — "Product not found" + back to shop link)
│   ├── herbs/
│   │   ├── page.tsx                 (new — SERVER, ISR 3600s, parallel fetch herbs + herb categories)
│   │   ├── loading.tsx              (new — filter bar skeleton + 8 herb card skeletons)
│   │   ├── error.tsx                (new — CLIENT, retry button)
│   │   └── [slug]/
│   │       ├── page.tsx             (new — SERVER, SSG + ISR 3600s, generateStaticParams, generateMetadata)
│   │       ├── loading.tsx          (new — full-page skeleton)
│   │       └── not-found.tsx        (new — "Herb not found" + back to library link)
│   └── cart/
│       └── page.tsx                 (new — CLIENT "use client", reads CartContext)
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx               (new — SERVER shell composing Nav + CartButton)
│   │   ├── Footer.tsx               (new — SERVER, static links + copyright)
│   │   ├── Nav.tsx                  (new — CLIENT, mobile menu toggle, usePathname active link)
│   │   └── CartButton.tsx           (new — CLIENT, bag icon + item count badge, calls openCart())
│   ├── shop/
│   │   ├── ProductCard.tsx          (new — SERVER, SimpleProduct prop)
│   │   ├── ProductGrid.tsx          (new — SERVER, SimpleProduct[] prop)
│   │   ├── ProductDetail.tsx        (new — SERVER, composes PriceDisplay/StockBadge/AddToCartButton)
│   │   ├── AddToCartButton.tsx      (new — CLIENT "use client", runs ADD_TO_CART mutation, updates CartContext)
│   │   ├── CategoryFilter.tsx       (new — CLIENT "use client", URL-based ?category= filter via useRouter)
│   │   ├── StockBadge.tsx           (new — SERVER)
│   │   └── PriceDisplay.tsx         (new — SERVER, handles sale price display)
│   ├── cart/
│   │   ├── CartDrawer.tsx           (new — CLIENT, fixed slide-over, reads CartContext)
│   │   ├── CartItem.tsx             (new — CLIENT, qty stepper + remove, calls UPDATE/REMOVE mutations)
│   │   ├── CartSummary.tsx          (new — CLIENT, totals + "Proceed to Checkout" CTA)
│   │   └── CartEmpty.tsx            (new — SERVER-safe, pure display, link to /shop)
│   └── herbs/
│       ├── HerbCard.tsx             (new — SERVER, Herb prop)
│       ├── HerbGrid.tsx             (new — SERVER, Herb[] prop)
│       ├── HerbDetail.tsx           (new — SERVER, composes HerbFields + RelatedProductLinks)
│       ├── HerbFilterBar.tsx        (new — CLIENT "use client", URL-based category + text search)
│       ├── HerbFields.tsx           (new — SERVER, renders ACF sections: latin name, benefits, etc.)
│       └── RelatedProductLinks.tsx  (new — SERVER, links to product pages)
│
├── context/
│   └── CartContext.tsx              (new — CLIENT "use client", useReducer for cart state + drawer state)
│
└── lib/
    └── utils/
        ├── cn.ts                    (new — simple className merge helper)
        ├── format.ts                (new — formatPrice, formatStockStatus, truncate)
        └── seo.ts                   (new — stripHtml, buildProductJsonLd, buildHerbJsonLd)

Project root:
├── CLAUDE.md                        (expand — full dev guide replacing the @AGENTS.md stub)
└── .claude/
    └── commands/
        ├── new-page.md              (new — custom skill: scaffold App Router page)
        ├── new-query.md             (new — custom skill: scaffold query + type)
        └── new-component.md         (new — custom skill: scaffold component with correct directive)
```

---

## Key Component Signatures

```ts
// SERVER components (no directive)
ProductCard({ product: SimpleProduct, priority?: boolean })
ProductGrid({ products: SimpleProduct[] })
ProductDetail({ product: SimpleProduct })
StockBadge({ status: 'IN_STOCK' | 'OUT_OF_STOCK' | 'ON_BACKORDER', quantity?: number | null })
PriceDisplay({ price: string, regularPrice: string, salePrice: string | null, size?: 'sm'|'md'|'lg' })
HerbCard({ herb: Herb, priority?: boolean })
HerbGrid({ herbs: Herb[] })
HerbDetail({ herb: Herb })
HerbFields({ fields: HerbFields, showAll?: boolean })
RelatedProductLinks({ products: Array<{ name: string; slug: string }> })
CartEmpty()  // no props
Header()     // no props
Footer()     // no props

// CLIENT "use client" components
AddToCartButton({ productId: number, productName: string, stockStatus: ..., disabled?: boolean })
CategoryFilter({ categories: Array<{name,slug,count}>, activeCategory: string | null })
HerbFilterBar({ categories: Array<{name,slug,count}>, activeCategory: string | null })
Nav()           // no props, uses usePathname
CartButton()    // no props, reads CartContext
CartDrawer()    // no props, reads CartContext
CartItem({ item: CartLineItem })
CartSummary({ subtotal, total, shippingTotal, itemCount })
```

---

## CartContext Shape

```ts
// src/context/CartContext.tsx
interface CartState {
  cart: Cart | null;
  isOpen: boolean;     // drawer open/close
  isLoading: boolean;  // initial cart fetch
}
type CartAction =
  | { type: 'SET_CART'; cart: Cart }
  | { type: 'CLEAR_CART' }
  | { type: 'OPEN_CART' }
  | { type: 'CLOSE_CART' }
  | { type: 'SET_LOADING'; loading: boolean };

// CartProvider: fetches GET_CART on mount using cartHeaders() for session
// useCart() hook: throws if used outside CartProvider
```

CartProvider is inserted in `src/app/layout.tsx` wrapping Header/children/CartDrawer/Footer, inside ApolloWrapper.

---

## ISR + Static Generation Strategy

| Route | `revalidate` | `generateStaticParams` |
|---|---|---|
| `/` (homepage) | 60 | no |
| `/shop` | 60 | no |
| `/product/[slug]` | 60 | yes — `GET_ALL_PRODUCT_SLUGS` |
| `/herbs` | 3600 | no |
| `/herbs/[slug]` | 3600 | yes — `GET_ALL_HERB_SLUGS` |

---

## Metadata Strategy

- **Root layout:** expand to `title: { template: '%s | Juiced!', default: 'Juiced! | Herbs, Teas & Supplements' }` + base OG config
- **`/product/[slug]`:** `generateMetadata()` — product name, shortDescription, product image OG
- **`/herbs/[slug]`:** `generateMetadata()` — herb title, excerpt (stripped), featured image OG
- **`/shop`:** static `export const metadata`
- **`/herbs`:** static `export const metadata`
- JSON-LD `<script>` tags for Product schema on product detail pages

---

## Next.js 15 Breaking Changes to Respect

- `params` and `searchParams` in pages/layouts are **Promises** — always `await params` and `await searchParams`
- `generateMetadata({ params })` — `params` is also a Promise
- No `getStaticProps`/`getServerSideProps` — use async server components + `generateStaticParams`
- `cookies()` and `headers()` are async (relevant if cart session moves server-side)

---

## Implementation Order

**Phase 0 — Project Documentation & Developer Tooling (do this first)**
1. Expand `CLAUDE.md` — full dev guide (tech stack, RSC conventions, query patterns, cart system, SEO, deployment, gotchas)
2. Create `.claude/commands/new-page.md` — scaffold App Router page skill
3. Create `.claude/commands/new-query.md` — scaffold query + type skill
4. Create `.claude/commands/new-component.md` — scaffold component with correct directive

**Phase 1 — Infrastructure (unblocks everything)**
5. Fix Apollo `client.ts` — remove global `fetchOptions: { cache: "no-store" }`
6. Upgrade `wrapper.tsx` — add session token capture `ApolloLink`
7. Create `src/lib/utils/cn.ts`, `format.ts`, `seo.ts`
8. Create `src/context/CartContext.tsx`
9. Update `src/app/layout.tsx` — CartProvider + Header + Footer + CartDrawer + expanded metadata

**Phase 2 — Layout Shell**
6. Footer, Nav, CartButton, Header
7. CartEmpty, CartSummary, CartItem, CartDrawer

**Phase 3 — Shop Routes**
8. StockBadge, PriceDisplay, ProductCard, ProductGrid
9. AddToCartButton (cart mutation integration + CartContext dispatch)
10. CategoryFilter, shop loading/error, `app/shop/page.tsx`
11. ProductDetail, product/[slug] page + loading + not-found
12. Refactor homepage `page.tsx` to use ProductGrid

**Phase 4 — Herb Library**
13. HerbCard, HerbGrid, RelatedProductLinks, HerbFields, HerbDetail
14. HerbFilterBar, herbs loading/error, `app/herbs/page.tsx`
15. herbs/[slug] page + loading + not-found

**Phase 5 — Polish**
16. `app/cart/page.tsx`
17. JSON-LD on product/herb detail pages
18. Brand design tokens in `globals.css`
19. Expand `CLAUDE.md`
20. `.claude/commands/` skill files

---

## Verification

- `npm run dev` loads homepage with Header/Nav/Footer/CartDrawer visible
- `/shop` renders product grid with CategoryFilter; selecting a category filters products
- `/product/[slug]` renders product detail; "Add to Cart" opens CartDrawer with item
- `/herbs` renders herb library; filter bar narrows results
- `/herbs/[slug]` renders herb detail with ACF fields
- ISR: publish a new WP product → appears on `/shop` within 60s
- Cart: session token appears in localStorage after first add-to-cart
- TypeScript: `npm run build` completes with zero type errors
