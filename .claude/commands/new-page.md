# /new-page

Scaffold a new Next.js 15 App Router page for the Juiced! storefront.

**Usage:** `/new-page <path> [client]`

Examples:
- `/new-page shop/featured` — server component page at `src/app/shop/featured/page.tsx`
- `/new-page account/orders client` — client component at `src/app/account/orders/page.tsx`
- `/new-page product/[slug]` — dynamic route with generateStaticParams

---

## Rules

1. Place the file at `src/app/$ARGUMENTS/page.tsx`
2. Default to **server component** (no `"use client"`) unless `client` appears in the arguments
3. All pages must have proper JSDoc comment at the top describing the page purpose
4. For **server pages** that fetch data:
   - Import `getClient` from `@/lib/apollo/client`
   - Import the relevant query from `@/lib/queries/`
   - Export `revalidate` constant (60 for shop/products, 3600 for herbs)
   - Export static `metadata` or `generateMetadata()` for SEO
5. For **dynamic routes** (`[slug]`):
   - Export `generateStaticParams()` using the appropriate `GET_ALL_*_SLUGS` query
   - Always `await params` — Next.js 15: `params` is a `Promise<{ slug: string }>`
   - Call `notFound()` if the queried resource is null
   - Create `not-found.tsx` in the same directory
6. Create `loading.tsx` in the same directory (Tailwind `animate-pulse` skeletons)
7. Create `error.tsx` for listing pages (add `"use client"`, accept `error` + `reset` props)
8. Use existing components from `src/components/` — do not inline JSX that belongs in a component
9. For `searchParams`: always `await searchParams` — it is also a `Promise` in Next.js 15

---

## Server Page Template (with data fetching)

```tsx
/**
 * [Page description — what this page renders and why]
 */
import type { Metadata } from "next";
import { getClient } from "@/lib/apollo/client";
import { GET_PRODUCTS } from "@/lib/queries/products";
import { ProductGrid } from "@/components/shop/ProductGrid";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Page Title",
  description: "Page description for SEO.",
};

export default async function ExamplePage() {
  const { data } = await getClient().query({ query: GET_PRODUCTS });

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-brand-bark mb-8">Page Title</h1>
      <ProductGrid products={data.products.nodes} />
    </main>
  );
}
```

## Dynamic Route Template (SSG + ISR)

```tsx
/**
 * [Entity] detail page — statically generated at build time, revalidated on ISR schedule.
 * Calls notFound() if the slug does not match a known [entity].
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getClient } from "@/lib/apollo/client";
import { GET_PRODUCT, GET_ALL_PRODUCT_SLUGS } from "@/lib/queries/products";
import type { SimpleProduct } from "@/types/product";

export const revalidate = 60;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const { data } = await getClient().query({ query: GET_ALL_PRODUCT_SLUGS });
  return data.products.nodes.map((p: { slug: string }) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getClient().query({
    query: GET_PRODUCT,
    variables: { slug },
  });
  if (!data.product) return { title: "Not Found" };
  return {
    title: data.product.name,
    description: data.product.shortDescription,
  };
}

export default async function ExampleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data } = await getClient().query({
    query: GET_PRODUCT,
    variables: { slug },
  });

  if (!data.product) notFound();
  const product = data.product as SimpleProduct;

  return (
    <main className="container mx-auto px-4 py-8">
      <h1>{product.name}</h1>
    </main>
  );
}
```

## Client Page Template

```tsx
/**
 * [Page description — why this is a client component]
 */
"use client";

import { useCart } from "@/context/CartContext";

export default function ExampleClientPage() {
  const { state } = useCart();

  return (
    <main className="container mx-auto px-4 py-8">
      {/* page content */}
    </main>
  );
}
```

## loading.tsx Template

```tsx
/**
 * Loading skeleton for [page name] — displayed via Suspense while the page renders.
 */
export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-8 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-48 mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-square bg-gray-200 rounded-lg" />
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
```

## error.tsx Template

```tsx
/**
 * Error boundary for [page name] — shown when the page throws during render.
 * The reset() function re-attempts rendering the segment.
 */
"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h2 className="text-xl font-semibold text-brand-bark mb-4">
        Something went wrong
      </h2>
      <p className="text-gray-600 mb-6">{error.message}</p>
      <button
        onClick={reset}
        className="px-4 py-2 bg-brand-green text-white rounded hover:bg-brand-green-light transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
```

## not-found.tsx Template

```tsx
/**
 * 404 page for [entity] detail route — shown when notFound() is called.
 */
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h2 className="text-2xl font-bold text-brand-bark mb-4">Not Found</h2>
      <p className="text-gray-600 mb-6">
        The [entity] you are looking for does not exist.
      </p>
      <Link
        href="/shop"
        className="text-brand-green underline hover:text-brand-green-light"
      >
        Back to Shop
      </Link>
    </div>
  );
}
```
