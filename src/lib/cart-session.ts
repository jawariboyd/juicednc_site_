/**
 * WooGraphQL uses a session token to maintain cart state for guest users.
 * The token comes back in the `woocommerce-session` response header after
 * the first cart mutation (e.g. addToCart). We store it in localStorage and
 * send it as a request header on all subsequent cart operations.
 */

const SESSION_KEY = "woo-session";

export function getCartSession(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(SESSION_KEY);
}

export function setCartSession(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SESSION_KEY, token);
}

export function clearCartSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Returns the headers object to attach to GraphQL cart requests.
 * Pass these to Apollo's context when running cart mutations/queries.
 *
 * Usage:
 *   client.mutate({ mutation: ADD_TO_CART, context: { headers: cartHeaders() } })
 */
export function cartHeaders(): Record<string, string> {
  const token = getCartSession();
  if (!token) return {};
  return { "woocommerce-session": `Session ${token}` };
}
