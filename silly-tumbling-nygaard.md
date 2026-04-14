# Juiced! — Headless WooCommerce + Next.js Architecture Plan

## Context
Building a greenfield e-commerce store for a client selling herbs, teas, supplements, and skincare. The client manages everything through WooCommerce/WordPress admin. The frontend is Next.js (App Router) for full design control. The site also includes a "Digital Herb Library" — a browsable, searchable reference for each herb. API layer: WPGraphQL + WooGraphQL (single endpoint, efficient queries).

---

## Step 0 — Prerequisites (Do This First)

### Software to Install
| Tool | Why | Link |
|------|-----|------|
| **Node.js LTS** (v20+) | Runs Next.js | nodejs.org |
| **LocalWP** | Runs WordPress locally (no Docker/MAMP needed) | localwp.com |
| **VS Code** | IDE | code.visualstudio.com |
| **Git** | Version control | git-scm.com |

Verify installs:
```bash
node -v        # should print v20+
npm -v
git --version
```

### Accounts to Create
| Account | Why |
|---------|-----|
| **GitHub** | Host the Next.js repo |
| **Vercel** | Deploy the Next.js frontend (free tier works) |
| **Stripe** | Payment processing (or PayPal — your client's choice) |

---

## Step 1 — Set Up Local WordPress with LocalWP

1. Download and install **LocalWP** from localwp.com
2. Open LocalWP → **Create a new site**
   - Site name: `juiced`
   - Environment: Preferred (PHP 8.x, MySQL 8)
   - WordPress username/password: set something you'll remember
3. Click **Start Site** → LocalWP gives you `http://juiced.local`
4. Click **WP Admin** to open the WordPress dashboard

### Install Required Plugins (in WP Admin → Plugins → Add New)
Install and activate these in order:

| Plugin | Search for |
|--------|-----------|
| WooCommerce | "WooCommerce" |
| WPGraphQL | "WPGraphQL" |
| WooGraphQL (QL for WooCommerce) | "QL for WooCommerce" |
| Advanced Custom Fields | "Advanced Custom Fields" |
| WPGraphQL for ACF | "WPGraphQL for ACF" |
| JWT Authentication for WP-API | "JWT Authentication for WP-API" |

> WooCommerce will run its setup wizard — complete it (store location, currency, etc.)

### Verify GraphQL is Working
After WPGraphQL is active, go to: `http://juiced.local/graphql`
You should see the GraphiQL IDE. Run this test query:
```graphql
query { products { nodes { name } } }
```
If it returns data (or an empty array), the API is working.

---

## Step 2 — Bootstrap the Next.js Project

```bash
# In your terminal, cd to where you keep projects
npx create-next-app@latest juiced-storefront \
  --typescript \
  --app \
  --tailwind \
  --eslint

cd juiced-storefront

# Install GraphQL client
npm install @apollo/client graphql @apollo/experimental-nextjs-app-support
```

---

## Phase 3 — Project Structure

```
juiced-storefront/
├── CLAUDE.md                          # Project conventions + dev commands
├── .env.local                         # WP URL, API URL, WC keys
├── .claude/
│   └── commands/                      # Custom slash commands (skills)
│       ├── new-page.md
│       ├── new-query.md
│       └── new-component.md
│
├── app/
│   ├── layout.tsx                     # Root layout: ApolloWrapper, fonts, nav
│   ├── page.tsx                       # Homepage / hero
│   ├── shop/
│   │   └── page.tsx                   # All products, category filter
│   ├── product/[slug]/page.tsx        # Product detail (SSG + ISR 60s)
│   ├── herbs/
│   │   ├── page.tsx                   # Herb library index (search + filter)
│   │   └── [slug]/page.tsx            # Herb detail (SSG + ISR 1hr)
│   └── cart/page.tsx                  # Cart (client component)
│
├── components/
│   ├── layout/                        # Header, Footer, Nav
│   ├── shop/                          # ProductCard, AddToCartButton (client)
│   ├── cart/                          # CartDrawer (client), CartItem
│   └── herbs/                         # HerbCard, HerbFilterBar (client)
│
├── lib/
│   ├── apollo/
│   │   ├── client.ts                  # Apollo client (App Router safe)
│   │   └── wrapper.tsx                # ApolloWrapper for RSC boundary
│   ├── queries/
│   │   ├── products.ts                # GET_PRODUCTS, GET_PRODUCT
│   │   ├── herbs.ts                   # GET_HERBS, GET_HERB
│   │   └── cart.ts                    # ADD_TO_CART, GET_CART mutations
│   └── cart-session.ts                # Session token localStorage helpers
│
└── types/
    ├── product.ts
    ├── herb.ts
    └── cart.ts
```

---

## Phase 4 — Custom Post Type for Herb Library

Create a small custom plugin in LocalWP:

**File:** `wp-content/plugins/juiced-cpt/juiced-cpt.php`

Registers `herb` CPT and `herb_category` taxonomy with `show_in_graphql: true` so WPGraphQL exposes them automatically.

Then in ACF, create field group "Herb Details" on the `herb` post type with fields:
- `latin_name`, `benefits`, `usage_notes`, `cautions`, `preparation_methods`, `origin`, `related_products`
All fields: enable "Show in GraphQL."

---

## Phase 5 — CLAUDE.md + Custom Skills

**`CLAUDE.md`** in project root covers:
- Tech stack overview
- How to run local dev (`npm run dev` + start LocalWP)
- Environment variable reference
- Where GraphQL queries live and how to add new ones
- RSC vs `"use client"` conventions
- How to add a new herb field end-to-end (ACF → GraphQL → TypeScript → component)
- Deployment (Vercel for frontend, WP hosting TBD)

**`.claude/commands/`** custom skills:
- `/new-page` — scaffolds an App Router page with correct RSC pattern
- `/new-query` — scaffolds a `lib/queries/` file + matching TypeScript type
- `/new-component` — scaffolds a component in the right folder with `"use client"` if needed

---

## Data Flow Summary

```
WP Admin (client edits products/herbs)
        ↓
WooCommerce + herb CPT + ACF
        ↓
WPGraphQL + WooGraphQL endpoint (/graphql)
        ↓
Next.js server components (SSG + ISR)
        ↓
User's browser (React, Tailwind)
        ↓
Cart mutations → WooGraphQL session token → WC hosted checkout
```

---

## Verification Checklist
- [ ] `http://juiced.local/graphql` loads GraphiQL IDE
- [ ] `query { products { nodes { name } } }` returns WooCommerce products
- [ ] `query { herbs { nodes { title } } }` returns herb CPT entries
- [ ] `npm run dev` → `/shop` renders products
- [ ] Add to cart → session token in localStorage → `/cart` shows item
- [ ] `/herbs` renders library → `/herbs/[slug]` shows ACF fields
- [ ] New WP product appears on `/shop` within 60s (ISR)
