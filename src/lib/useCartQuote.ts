import { useEffect, useState } from "react";
import marketplaceService, { type CartQuote } from "../api/services/marketplace";
import { useStoreCart } from "../context/StoreCartContext";

/**
 * Prices the cart on the server, so the cart, the checkout and the charge can
 * never disagree about delivery, discounts or fees. While a change is being
 * priced `quote` is null.
 */
export function useCartQuote(discountCode = "") {
  const { items } = useStoreCart();
  const [again, setAgain] = useState(0);
  const cart = JSON.stringify(items.map((i) => ({ productId: i.productId, quantity: i.quantity })));
  const key = `${cart}|${discountCode}|${again}`;
  const [done, setDone] = useState<{ key: string; quote: CartQuote | null; error: string }>();

  useEffect(() => {
    if (cart === "[]") return;
    let cancelled = false;
    const wait = setTimeout(() => {
      marketplaceService
        .quote(JSON.parse(cart), discountCode || undefined)
        .then((quote) => !cancelled && setDone({ key, quote, error: "" }))
        .catch((err) => {
          if (cancelled) return;
          const msg = err?.response?.data?.message;
          setDone({
            key,
            quote: null,
            error: (Array.isArray(msg) ? msg[0] : msg) ?? "We could not work out your total. Check your connection.",
          });
        });
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(wait);
    };
  }, [cart, discountCode, key]);

  const now = done?.key === key ? done : undefined;
  return { quote: now?.quote ?? null, error: now?.error ?? "", retry: () => setAgain((n) => n + 1) };
}
