/**
 * Server-side Apollo Client for use in React Server Components and generateStaticParams.
 * Registered with registerApolloClient so Next.js can deduplicate requests within a render.
 *
 * IMPORTANT: fetchOptions must NOT be set to { cache: "no-store" } here globally —
 * doing so bypasses Next.js's fetch instrumentation and breaks ISR (revalidate).
 * For queries that must bypass cache, pass per-request via:
 *   getClient().query({ query: ..., context: { fetchOptions: { cache: 'no-store' } } })
 */
import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";
import { registerApolloClient } from "@apollo/experimental-nextjs-app-support";

const WORDPRESS_API_URL = process.env.NEXT_PUBLIC_WORDPRESS_API_URL;

if (!WORDPRESS_API_URL) {
  throw new Error(
    "NEXT_PUBLIC_WORDPRESS_API_URL is not set. Add it to .env.local."
  );
}

export const { getClient, query, PreloadQuery } = registerApolloClient(() => {
  return new ApolloClient({
    cache: new InMemoryCache(),
    link: new HttpLink({
      uri: WORDPRESS_API_URL,
      // Explicit POST ensures query is sent in the request body, not URL params.
      // Some WPGraphQL hosts reject GET requests with query strings.
      fetchOptions: { method: "POST" },
    }),
  });
});
