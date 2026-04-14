# /new-query

Scaffold a new GraphQL query (or mutation) for the Juiced! storefront, including the matching TypeScript result type.

**Usage:** `/new-query <domain> <description>`

Examples:
- `/new-query product reviews` — adds a reviews query to `src/lib/queries/products.ts`
- `/new-query cart applyCoupon` — adds a mutation to `src/lib/queries/cart.ts`
- `/new-query orders list` — creates a new `src/lib/queries/orders.ts` file

---

## Rules

1. Add the query to the appropriate file in `src/lib/queries/`:
   - Products → `products.ts`
   - Herbs → `herbs.ts`
   - Cart operations → `cart.ts`
   - New domain → create `src/lib/queries/[domain].ts`
2. Use `gql` tag from `@apollo/client`
3. Define a **fragment** if fields will be reused across list and detail views
4. Add the matching TypeScript **result type** in `src/types/[domain].ts`
5. Name conventions:
   - Queries: `GET_[ENTITY]`, `GET_ALL_[ENTITY]_SLUGS`, `GET_[ENTITY]_[FILTER]`
   - Mutations: `ADD_TO_[ENTITY]`, `UPDATE_[ENTITY]`, `REMOVE_[ENTITY]`
6. Export all new symbols
7. All files must have proper JSDoc comments describing each query/mutation

---

## Query File Template (`src/lib/queries/[domain].ts`)

```ts
/**
 * GraphQL queries and mutations for [domain].
 * Endpoint: NEXT_PUBLIC_WORDPRESS_API_URL (WPGraphQL + WooGraphQL)
 */
import { gql } from "@apollo/client";

/** Reusable fields for [entity] list views. */
export const [ENTITY]_CARD_FRAGMENT = gql`
  fragment [Entity]Card on [WPGraphQLType] {
    id
    databaseId
    # ... fields
  }
`;

/**
 * Fetch a paginated list of [entities].
 * Variables: first (Int), after (String), category (String)
 */
export const GET_[ENTITIES] = gql`
  ${[ENTITY]_CARD_FRAGMENT}
  query Get[Entities]($first: Int = 12, $after: String, $category: String) {
    [entities](first: $first, after: $after, where: { category: $category }) {
      nodes {
        ...[Entity]Card
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/**
 * Fetch a single [entity] by slug for the detail page.
 * Variables: slug (String!)
 */
export const GET_[ENTITY] = gql`
  query Get[Entity]($slug: ID!) {
    [entity](id: $slug, idType: SLUG) {
      id
      databaseId
      # ... full detail fields
    }
  }
`;

/**
 * Fetch all [entity] slugs for generateStaticParams().
 * Returns only slugs — keeps the build-time query lean.
 */
export const GET_ALL_[ENTITY]_SLUGS = gql`
  query GetAll[Entity]Slugs {
    [entities](first: 100) {
      nodes {
        slug
      }
    }
  }
`;
```

## Mutation Template

```ts
/**
 * Mutation to [describe what the mutation does].
 * Requires woocommerce-session header via cartHeaders() for guest cart support.
 * Variables: [list variables]
 */
export const [ACTION]_[ENTITY] = gql`
  mutation [Action][Entity]($input: [InputType]!) {
    [action][Entity](input: $input) {
      [returnedFields]
    }
  }
`;
```

## Type File Template (`src/types/[domain].ts`)

```ts
/**
 * TypeScript interfaces for [domain] GraphQL responses.
 * Keep in sync with queries in src/lib/queries/[domain].ts.
 */

export interface [Entity] {
  id: string;
  databaseId: number;
  // ... fields matching the fragment
}

export interface [Entity]sQueryResult {
  [entities]: {
    nodes: [Entity][];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
}

export interface Single[Entity]QueryResult {
  [entity]: [Entity] | null;
}

// For mutations:
export interface [Action][Entity]Result {
  [action][Entity]: {
    // ... mutation return fields
  };
}
```

---

## Usage Examples

### In a Server Component
```ts
import { getClient } from "@/lib/apollo/client";
import { GET_[ENTITIES] } from "@/lib/queries/[domain]";
import type { [Entity]sQueryResult } from "@/types/[domain]";

const { data } = await getClient().query<[Entity]sQueryResult>({
  query: GET_[ENTITIES],
  variables: { first: 24 },
});
const items = data.[entities].nodes;
```

### In a Client Component (query)
```ts
"use client";
import { useQuery } from "@apollo/client";
import { GET_[ENTITIES] } from "@/lib/queries/[domain]";
import type { [Entity]sQueryResult } from "@/types/[domain]";

const { data, loading } = useQuery<[Entity]sQueryResult>(GET_[ENTITIES]);
```

### In a Client Component (mutation — cart)
```ts
"use client";
import { useMutation } from "@apollo/client";
import { [ACTION]_[ENTITY] } from "@/lib/queries/[domain]";
import { cartHeaders } from "@/lib/cart-session";

const [[actionEntity], { loading }] = useMutation([ACTION]_[ENTITY], {
  context: { headers: cartHeaders() },
  onCompleted: (data) => {
    // update CartContext
  },
});
```
