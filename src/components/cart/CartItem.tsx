/**
 * CartItem — a single line item in the cart drawer.
 * Client component: renders a quantity stepper and remove button,
 * both of which call WooGraphQL cart mutations and update CartContext on completion.
 */
"use client";

import { useState } from "react";
import Image from "next/image";
import { useMutation } from "@apollo/client/react";
import { UPDATE_CART_ITEM, REMOVE_CART_ITEM } from "@/lib/queries/cart";
import { cartHeaders } from "@/lib/cart-session";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils/format";
import type { CartLineItem } from "@/types/cart";
import type {
  UpdateCartItemQuantitiesResult,
  RemoveItemsFromCartResult,
} from "@/types/cart";

interface CartItemProps {
  item: CartLineItem;
}

export default function CartItem({ item }: CartItemProps) {
  const { dispatchCart } = useCart();
  const [isUpdating, setIsUpdating] = useState(false);

  const [updateItem] = useMutation<UpdateCartItemQuantitiesResult>(UPDATE_CART_ITEM);
  const [removeItem] = useMutation<RemoveItemsFromCartResult>(REMOVE_CART_ITEM);

  function handleQuantityChange(newQty: number) {
    if (newQty < 1) return;
    setIsUpdating(true);
    updateItem({
      // Pass variables matching the mutation signature: $key and $quantity.
      variables: { key: item.key, quantity: newQty },
      context: { headers: cartHeaders() },
      onCompleted: (data: UpdateCartItemQuantitiesResult) => {
        dispatchCart({ type: "SET_CART", cart: data.updateItemQuantities.cart });
        setIsUpdating(false);
      },
      onError: () => setIsUpdating(false),
    });
  }

  function handleRemove() {
    setIsUpdating(true);
    removeItem({
      variables: { keys: [item.key] },
      context: { headers: cartHeaders() },
      onCompleted: (data: RemoveItemsFromCartResult) => {
        dispatchCart({ type: "SET_CART", cart: data.removeItemsFromCart.cart });
        setIsUpdating(false);
      },
      onError: () => setIsUpdating(false),
    });
  }

  const product = item.product?.node;
  if (!product) return null;

  return (
    <li className={`flex gap-4 py-4 ${isUpdating ? "opacity-60 pointer-events-none" : ""}`}>
      {/* Product image */}
      <div className="relative w-16 h-16 shrink-0 rounded-sm overflow-hidden bg-brand-cream border border-brand-bark/15">
        {product.image ? (
          <Image
            src={product.image.sourceUrl}
            alt={product.image.altText || product.name}
            fill
            className="object-cover"
            sizes="64px"
          />
        ) : (
          <div className="w-full h-full bg-brand-bark/10" aria-hidden="true" />
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="font-display text-base text-brand-bark truncate leading-tight">
          {product.name}
        </p>
        <p className="text-sm text-brand-green mt-1">
          {formatPrice(item.total)}
        </p>

        {/* Quantity stepper */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() => handleQuantityChange(item.quantity - 1)}
            aria-label="Decrease quantity"
            className="w-7 h-7 flex items-center justify-center border border-brand-bark/20 bg-brand-cream rounded-full text-brand-bark hover:border-brand-green hover:text-brand-green transition-colors text-sm"
          >
            &minus;
          </button>
          <span className="text-sm w-6 text-center text-brand-bark">{item.quantity}</span>
          <button
            onClick={() => handleQuantityChange(item.quantity + 1)}
            aria-label="Increase quantity"
            className="w-7 h-7 flex items-center justify-center border border-brand-bark/20 bg-brand-cream rounded-full text-brand-bark hover:border-brand-green hover:text-brand-green transition-colors text-sm"
          >
            +
          </button>
        </div>
      </div>

      {/* Remove button */}
      <button
        onClick={handleRemove}
        aria-label={`Remove ${product.name} from cart`}
        className="self-start p-1 text-brand-bark/40 hover:text-brand-bark transition-colors shrink-0"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
    </li>
  );
}
