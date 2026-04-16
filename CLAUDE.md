# Juiced! — Developer Reference

> This file is the canonical source of truth for working in this codebase.
> Read it before making any changes. Keep it up to date.

---

## Project Overview

**Juiced!** is a headless e-commerce storefront for a client selling herbs, teas, supplements, and skincare. The site also features a **Digital Herb Library** — a browsable, searchable reference for each herb the client carries.

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript 5 |
| Styling | Tailwind CSS 4 |
| GraphQL client | Apollo Client 4 + `@apollo/experimental-nextjs-app-support` |
| Backend/CMS | WordPress + WooCommerce (managed by client) |
| API | WPGraphQL + WooGraphQL (single `/graphql` endpoint) |
| Custom fields | Advanced Custom Fields (ACF) + WPGraphQL for ACF |
| Auth/Session | JWT (WP) + WooGraphQL session tokens (guest cart) |
| Hosting | Frontend → Vercel; WordPress → client-managed (LocalWP in dev) |

Make sure each file has proper comments describing what the file does. 
---

## Running the Project

### Prerequisites
- Node.js v20+
- LocalWP running — site must be active at `http://juicednc.local`
- `.env.local` set up (see Environment Variables below)

### Start Development
```bash
npm run dev          # http://localhost:3000
```

### Build & Type Check
```bash
npm run build        # production build
npm run lint         # ESLint
npx tsc --noEmit    # type check without emitting
```

### Verify GraphQL is Working
Open `http://juicednc.local/graphql` — you should see the GraphiQL IDE.

Test queries:
```graphql
query { products { nodes { name } } }
query { herbs { nodes { title } } }
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_WORDPRESS_API_URL` | Yes | WPGraphQL endpoint, e.g. `http://juicednc.local/graphql` |
| `NEXT_PUBLIC_WC_CHECKOUT_URL` | Yes | WooCommerce hosted checkout URL |

All `NEXT_PUBLIC_` variables are exposed to the browser. Never put secrets in `NEXT_PUBLIC_` variables.

---

## Directory Structure

```
src/
├── app/                    # Next.js App Router routes
│   ├── layout.tsx          # Root layout: fonts, ApolloWrapper, CartProvider, Header/Footer
│   ├── page.tsx            # Homepage / hero
│   ├── shop/               # Product listing
│   ├── product/[slug]/     # Product detail (SSG + ISR 60s)
│   ├── herbs/              # Herb library index
│   ├── herbs/[slug]/       # Herb detail (SSG + ISR 3600s)
│   └── cart/               # Cart page (client component)
│
├── components/
│   ├── layout/             # Header, Footer, Nav, CartButton
│   ├── shop/               # ProductCard, ProductGrid, AddToCartButton, etc.
│   ├── cart/               # CartDrawer, CartItem, CartSummary, CartEmpty
│   └── herbs/              # HerbCard, HerbGrid, HerbDetail, HerbFilterBar, etc.
│
├── context/
│   └── CartContext.tsx     # Cart state + drawer open/close (React Context + useReducer)
│
├── lib/
│   ├── apollo/
│   │   ├── client.ts       # Server-side Apollo client (ISR-compatible)
│   │   └── wrapper.tsx     # Client-side ApolloNextAppProvider + session link
│   ├── queries/
│   │   ├── products.ts     # GET_PRODUCTS, GET_PRODUCT, GET_PRODUCT_CATEGORIES, GET_ALL_PRODUCT_SLUGS
│   │   ├── herbs.ts        # GET_HERBS, GET_HERB, GET_HERB_CATEGORIES, GET_ALL_HERB_SLUGS
│   │   └── cart.ts         # GET_CART, ADD_TO_CART, UPDATE_CART_ITEM, REMOVE_CART_ITEM
│   ├── cart-session.ts     # localStorage session token helpers + cartHeaders()
│   └── utils/
│       ├── cn.ts           # className merge helper
│       ├── format.ts       # formatPrice, formatStockStatus, truncate
│       └── seo.ts          # stripHtml, buildProductJsonLd, buildHerbJsonLd
│
└── types/
    ├── product.ts          # SimpleProduct, ProductCategory, ProductImage, etc.
    ├── herb.ts             # Herb, HerbFields, HerbCategory, HerbImage, etc.
    └── cart.ts             # Cart, CartLineItem, CartProduct, mutation result types
```

---

## Architecture: RSC vs. `"use client"`

**Default: everything is a Server Component.** Only add `"use client"` when the component needs:
- `useState` / `useReducer` / `useEffect`
- `useContext` (reading from CartContext, etc.)
- Event handlers (onClick, onChange, onSubmit)
- Browser APIs (localStorage, window, navigator)
- Apollo hooks (`useQuery`, `useMutation`)

### The Pattern
Server components fetch data and pass it as props to client islands:

```tsx
// app/shop/page.tsx — SERVER (no directive)
export default async function ShopPage() {
  const { data } = await getClient().query({ query: GET_PRODUCTS });
  return <ProductGrid products={data.products.nodes} />;
  //      ^ server component — no hooks, receives data as props
}

// components/shop/AddToCartButton.tsx — CLIENT
"use client";
export default function AddToCartButton({ productId }: { productId: number }) {
  const { openCart } = useCart();
  // runs mutation, updates CartContext
}
```

### Component Classification

| Component | Server/Client | Reason |
|---|---|---|
| ProductCard, ProductGrid | Server | Pure display, no interactivity |
| ProductDetail | Server | Composes server-only child components |
| AddToCartButton | Client | Runs mutation, reads CartContext |
| CategoryFilter | Client | URL manipulation via useRouter |
| HerbCard, HerbGrid | Server | Pure display |
| HerbFilterBar | Client | Search input state + URL params |
| Header | Server (shell) | Contains client islands (Nav, CartButton) |
| Nav | Client | Mobile menu toggle, usePathname |
| CartButton | Client | Reads CartContext for item count |
| CartDrawer | Client | Reads CartContext, slide-over animation |
| CartItem | Client | Quantity stepper, runs mutations |
| CartEmpty | Server-safe | Pure display, no hooks |

---

## Data Fetching

### Server Components (pages, layouts)
Use `getClient()` from `@/lib/apollo/client`:

```ts
import { getClient } from "@/lib/apollo/client";
import { GET_PRODUCTS } from "@/lib/queries/products";

const { data } = await getClient().query({
  query: GET_PRODUCTS,
  variables: { first: 24 },
});
```

### Client Components
Use Apollo hooks directly (the `ApolloNextAppProvider` in `wrapper.tsx` provides the client):

```ts
import { useQuery, useMutation } from "@apollo/client";
import { ADD_TO_CART } from "@/lib/queries/cart";
import { cartHeaders } from "@/lib/cart-session";

const [addToCart, { loading }] = useMutation(ADD_TO_CART, {
  context: { headers: cartHeaders() },
});
```

### Cart Mutations — Always Pass Session Headers
Every cart query/mutation must include the WooGraphQL session token:

```ts
context: { headers: cartHeaders() }
```

`cartHeaders()` returns `{ 'woocommerce-session': 'Session <token>' }` if a token exists in localStorage, or an empty object if not. WooGraphQL creates a new guest session on first cart operation and returns a session token in the response header — the Apollo afterware in `wrapper.tsx` captures this automatically.

---

## ISR Strategy

| Route | `revalidate` | Notes |
|---|---|---|
| `/` | 60s | Homepage product highlights |
| `/shop` | 60s | Product listing |
| `/product/[slug]` | 60s | SSG via `generateStaticParams` |
| `/herbs` | 3600s | Herb library (changes infrequently) |
| `/herbs/[slug]` | 3600s | SSG via `generateStaticParams` |

**Important:** The server Apollo client must NOT set `fetchOptions: { cache: "no-store" }` globally or ISR will be bypassed. If a specific query must bypass cache, pass `context: { fetchOptions: { cache: 'no-store' } }` per-request only.

---

## Next.js 15 Conventions

### `params` and `searchParams` are Promises
Always `await` them:

```ts
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // ...
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  // ...
}
```

### Special Files Per Route Segment
- `page.tsx` — the route UI
- `layout.tsx` — wraps children, persists across navigation
- `loading.tsx` — Suspense fallback (Tailwind `animate-pulse` skeletons)
- `error.tsx` — error boundary (must be `"use client"`, receives `error` + `reset` props)
- `not-found.tsx` — shown when `notFound()` is called
- `route.ts` — API route handler (replaces `pages/api/`)

### `notFound()` Pattern for Dynamic Routes
```ts
import { notFound } from "next/navigation";

const { data } = await getClient().query({ query: GET_PRODUCT, variables: { slug } });
if (!data.product) notFound();
```

---

## Cart System

### Session Flow
1. User lands on site — no session token exists
2. User clicks "Add to Cart" — `ADD_TO_CART` mutation fires with no session header
3. WooGraphQL creates a guest cart, returns `woocommerce-session` response header
4. Apollo afterware in `wrapper.tsx` captures the header, calls `setCartSession(token)`
5. Token stored in `localStorage` under key `woocommerce-session`
6. All subsequent cart operations send `cartHeaders()` — WooGraphQL associates them with the guest cart
7. On checkout: user is redirected to WooCommerce hosted checkout (`NEXT_PUBLIC_WC_CHECKOUT_URL`)

### CartContext
- Lives in `src/context/CartContext.tsx`
- State: `{ cart: Cart | null, isOpen: boolean, isLoading: boolean }`
- Actions: `SET_CART`, `CLEAR_CART`, `OPEN_CART`, `CLOSE_CART`, `SET_LOADING`
- Custom hook: `useCart()` — throws if used outside `<CartProvider>`
- `CartProvider` fetches `GET_CART` on mount (with session headers) to restore cart state

### Cart Update Flow
```
AddToCartButton click
  → useMutation(ADD_TO_CART, { context: { headers: cartHeaders() } })
  → On success: dispatchCart({ type: 'SET_CART', cart: data.addToCart.cart })
  → openCart() to open the CartDrawer
  → Apollo afterware captures woocommerce-session header if new session
```

---

## Adding a New GraphQL Query

1. Define the query in `src/lib/queries/[domain].ts` using `gql` tag
2. Add a TypeScript result type in `src/types/[domain].ts`
3. Use in server component: `getClient().query({ query: MY_QUERY })`
4. Use in client component: `useQuery(MY_QUERY)`
5. For cart/auth queries: add `context: { headers: cartHeaders() }`

Use `/new-query` skill to scaffold both files at once.

---

## Adding a New Product Field

1. In WP Admin: add the field to the WooCommerce product
2. Check it appears in the WPGraphQL schema at `http://juicednc.local/graphql`
3. Add the field to `PRODUCT_CARD_FRAGMENT` or `GET_PRODUCT` in `src/lib/queries/products.ts`
4. Update `SimpleProduct` interface in `src/types/product.ts`
5. Update the relevant component to display the field

---

## Adding a New Herb ACF Field

1. In WP Admin → ACF: add field to "Herb Details" field group on `herb` post type
2. Enable "Show in GraphQL" on the field
3. Add the field to `HERB_CARD_FRAGMENT` or `GET_HERB` in `src/lib/queries/herbs.ts`
4. Update `HerbFields` interface in `src/types/herb.ts`
5. Update `HerbFields` component in `src/components/herbs/HerbFields.tsx`

---

## Site Settings (WP-editable global copy)

Site-wide editable strings (like the header announcement) are managed from an
**ACF Options Page** in WordPress:

- **WP location:** WP Admin → *Site Settings*
- **GraphQL root:** `siteSettings.siteSettingsFields`
- **Query:** `GET_SITE_SETTINGS` in [src/lib/queries/site-settings.ts](src/lib/queries/site-settings.ts)
- **Types:** [src/types/site-settings.ts](src/types/site-settings.ts)
- **WP setup steps + PHP snippet:** see doc block at the top of
  `src/lib/queries/site-settings.ts`

### Adding a new editable site-wide field

1. In WP Admin → ACF → *Site Settings* field group: add the field, enable
   "Show in GraphQL".
2. Add the field to the `siteSettingsFields { ... }` selection in
   `GET_SITE_SETTINGS`.
3. Add the field to `SiteSettingsFields` in `src/types/site-settings.ts`.
4. Read it in a server component with `getClient().query({ query: GET_SITE_SETTINGS })`
   and pass a fallback value for when the WP field is empty or unreachable.

---

## Styling Conventions

- **Tailwind CSS 4** — utility classes for all styling
- **No inline styles** — use Tailwind utilities or `cn()` for conditional classes
- **`cn()` utility** — `import { cn } from "@/lib/utils/cn"` for merging conditional classes
- **Design tokens** — brand colors defined in `globals.css` under `@theme`
- **Brand palette:**
  - Primary / CTAs / prices: `brand-green` (`#2d6a4f`)
  - Hover states: `brand-green-light` (`#52b788`)
  - Sale / badge accents: `brand-gold` (`#b7791f`)
  - Background tints: `brand-cream` (`#fdf8f0`)
  - Headings / footer: `brand-bark` (`#5c4033`)
- **Loading states** — `animate-pulse bg-gray-200 rounded` skeleton divs

---

## SEO

- Root layout metadata uses a title template: `'%s | Juiced!'`
- Dynamic pages (`/product/[slug]`, `/herbs/[slug]`) use `generateMetadata()` — await params
- JSON-LD structured data scripts are rendered via `<script type="application/ld+json">` in page components
- `buildProductJsonLd()` and `buildHerbJsonLd()` helpers live in `src/lib/utils/seo.ts`
- `stripHtml()` strips WooCommerce/WP HTML from description fields for use in `<meta description>`

---

## Deployment

- **Frontend:** Vercel — connect GitHub repo, set env vars in Vercel dashboard
- **On-demand revalidation (future):** add a WooCommerce webhook that calls Next.js's `/api/revalidate` route when products are updated
- **WordPress:** client-managed hosting (production); LocalWP for local dev

---

## Common Gotchas

| Issue | Cause | Fix |
|---|---|---|
| ISR not working | Apollo `fetchOptions: { cache: "no-store" }` set globally | Remove from `HttpLink`; set per-request only for cart |
| `params` is `undefined` | Forgot to `await params` in Next.js 15 | Always destructure after `await params` |
| Cart not persisting | Session token not in localStorage | Check Apollo afterware in `wrapper.tsx` is capturing `woocommerce-session` header |
| WooCommerce prices contain HTML | WC returns prices wrapped in `<span>` | Use `formatPrice()` from `@/lib/utils/format` |
| Herb excerpt has HTML | WP `excerpt` field includes `<p>` tags | Use `stripHtml()` from `@/lib/utils/seo` |
| `useCart()` throws | Component using cart hook is not inside `CartProvider` | Check component is rendered inside `<CartProvider>` in layout |
| Image optimization fails | `next.config.ts` missing hostname | Add domain to `images.remotePatterns` |
