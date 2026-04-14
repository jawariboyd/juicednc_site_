/**
 * Client-side Apollo provider for the Next.js App Router.
 * Uses ApolloNextAppProvider from @apollo/experimental-nextjs-app-support to bridge
 * the RSC boundary — server-fetched data shares the cache with client-side queries.
 *
 * Also includes a custom ApolloLink afterware that captures the woocommerce-session
 * response header from WooGraphQL and persists it to localStorage. This is what enables
 * the guest cart session to survive page navigations.
 *
 * Note: Apollo Client v4 uses rxjs Observables internally. The afterware uses
 * rxjs `tap` to intercept responses without modifying them.
 */
"use client";

import {
  ApolloNextAppProvider,
  ApolloClient,
  InMemoryCache,
} from "@apollo/experimental-nextjs-app-support";
import { HttpLink } from "@apollo/client";
import { setCartSession } from "@/lib/cart-session";

function makeClient() {
  // Custom fetch captures the woocommerce-session response header before
  // Apollo consumes the Response. WooGraphQL returns this header on cart
  // operations to establish/rotate the guest session token; persisting it to
  // localStorage is what lets cartHeaders() attach the same session on the
  // next mutation so items accumulate in one cart instead of each click
  // spawning a fresh guest cart.
  const sessionFetch: typeof fetch = async (input, init) => {
    const response = await fetch(input, init);
    const token = response.headers.get("woocommerce-session");
    if (token) {
      const stripped = token.startsWith("Session ")
        ? token.replace("Session ", "")
        : token;
      setCartSession(stripped);
    }
    return response;
  };

  const httpLink = new HttpLink({
    uri: process.env.NEXT_PUBLIC_WORDPRESS_API_URL,
    fetch: sessionFetch,
  });

  return new ApolloClient({
    cache: new InMemoryCache(),
    link: httpLink,
  });
}

export function ApolloWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ApolloNextAppProvider makeClient={makeClient}>
      {children}
    </ApolloNextAppProvider>
  );
}
