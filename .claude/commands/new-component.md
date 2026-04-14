# /new-component

Scaffold a new React component for the Juiced! storefront.

**Usage:** `/new-component <domain>/<ComponentName> [client]`

Examples:
- `/new-component shop/SaleBadge` — server component at `src/components/shop/SaleBadge.tsx`
- `/new-component cart/PromoCodeInput client` — client component with `"use client"`
- `/new-component herbs/HerbQuickFacts` — server component for herb detail sections
- `/new-component layout/Breadcrumb` — server component for navigation breadcrumbs

---

## Rules

1. Place the file at `src/components/$domain/$ComponentName.tsx`
2. **Default: server component** (no `"use client"` directive)
3. Add `"use client"` only when the component needs: `useState`, `useEffect`, `useContext`, event handlers, browser APIs, or Apollo hooks
4. Every component file must have a JSDoc comment at the top describing its purpose
5. Define a **TypeScript interface** for all props — named `[ComponentName]Props`
6. Import types from `src/types/` — never define inline type aliases for domain types
7. Import `cn()` from `@/lib/utils/cn` for conditional class merging
8. Use `formatPrice()` / `formatStockStatus()` from `@/lib/utils/format` for data display
9. Use **Tailwind CSS 4 utility classes** for all styling — no inline styles
10. Export the component as `default function`
11. Client components receive all async/server data as **props** — they do not fetch their own data (exception: cart mutations via `useMutation`)
12. Server components may be `async` and call `getClient()` if they need their own data

---

## Server Component Template

```tsx
/**
 * [ComponentName] — [one-line description of what this component renders].
 * Server component: no interactivity, receives all data as props.
 */
import { cn } from "@/lib/utils/cn";
import type { SimpleProduct } from "@/types/product";
// import other types as needed

interface [ComponentName]Props {
  // define all props with explicit types
  product: SimpleProduct;
  className?: string;
}

export default function [ComponentName]({ product, className }: [ComponentName]Props) {
  return (
    <div className={cn("", className)}>
      {/* component content */}
    </div>
  );
}
```

## Client Component Template

```tsx
/**
 * [ComponentName] — [one-line description of what this component does].
 * Client component: [explain why — e.g., "manages form state", "reads CartContext"].
 */
"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
// import types, context, hooks as needed

interface [ComponentName]Props {
  // define all props with explicit types
}

export default function [ComponentName]({ }: [ComponentName]Props) {
  const [state, setState] = useState(/* initial value */);

  return (
    <div className={cn("")}>
      {/* component content */}
    </div>
  );
}
```

## Async Server Component Template (fetches its own data)

```tsx
/**
 * [ComponentName] — [description]. Fetches [what] from GraphQL.
 * Server component: async, uses getClient() directly.
 */
import { getClient } from "@/lib/apollo/client";
import { GET_[QUERY] } from "@/lib/queries/[domain]";
import { cn } from "@/lib/utils/cn";

interface [ComponentName]Props {
  className?: string;
}

export default async function [ComponentName]({ className }: [ComponentName]Props) {
  const { data } = await getClient().query({ query: GET_[QUERY] });

  return (
    <div className={cn("", className)}>
      {/* component content */}
    </div>
  );
}
```

---

## Domain-Specific Guidelines

### `layout/` components
- `Header.tsx` — server shell; import `Nav` and `CartButton` (client islands)
- `Footer.tsx` — server only; static links and copyright
- `Nav.tsx` — client; uses `usePathname()` for active link, `useState` for mobile menu
- `CartButton.tsx` — client; reads `useCart()`, calls `openCart()`

### `shop/` components
- Card and grid components → server (pure display)
- `AddToCartButton` → client, runs `useMutation(ADD_TO_CART)` and dispatches to CartContext
- `CategoryFilter` → client, updates `?category=` URL param via `useRouter` + `useSearchParams`
- Display price with `<PriceDisplay>` (handles sale price strikethrough)
- Display stock with `<StockBadge>` (handles IN_STOCK / OUT_OF_STOCK / ON_BACKORDER)

### `cart/` components
- All cart components are client components (they read from CartContext)
- `CartDrawer` → no props, reads `useCart()` for isOpen + cart data
- `CartItem` → takes `CartLineItem` prop, runs UPDATE and REMOVE mutations
- Always pass `context: { headers: cartHeaders() }` to cart mutations

### `herbs/` components
- Card and grid → server
- `HerbFilterBar` → client, handles `?category=` and `?q=` URL params
- `HerbFields` → server, receives `HerbFields` type prop (ACF data)
- `RelatedProductLinks` → server, renders links to `/product/[slug]`

---

## Import Cheat Sheet

```ts
// Types
import type { SimpleProduct } from "@/types/product";
import type { Herb, HerbFields } from "@/types/herb";
import type { Cart, CartLineItem } from "@/types/cart";

// Utils
import { cn } from "@/lib/utils/cn";
import { formatPrice, formatStockStatus, truncate } from "@/lib/utils/format";
import { stripHtml } from "@/lib/utils/seo";

// Cart context (client only)
import { useCart } from "@/context/CartContext";

// Apollo (client components)
import { useMutation, useQuery } from "@apollo/client";
import { cartHeaders } from "@/lib/cart-session";

// Apollo (server components)
import { getClient } from "@/lib/apollo/client";

// Next.js
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { notFound } from "next/navigation";
```
