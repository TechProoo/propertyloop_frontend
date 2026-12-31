import { Link, useNavigate } from "react-router-dom";
import {
  
  
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ShieldCheck,
  Truck,
  ArrowRight,
  Store as StoreIcon,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import Seo from "../components/Seo";
import { useStoreCart } from "../context/StoreCartContext";
import { useCartQuote } from "../lib/useCartQuote";
import DeliveryLines from "../components/marketplace/DeliveryLines";
import { Stage, stageGhost } from "../components/ui/stage";

const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

const MarketplaceCart = () => {
  const navigate = useNavigate();
  const { itemsByStore, subtotal, count, setQuantity, removeItem, clear } =
    useStoreCart();

  const { quote, error, retry } = useCartQuote();
  const amount = (n?: number) =>
    n === undefined ? (
      error ? "–" : <span className="inline-block h-4 w-16 rounded-full bg-black/10 animate-pulse" aria-label="Working it out" />
    ) : (
      naira(n)
    );

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Your cart · PropertyLoop Marketplace"
        description="Review items from your favourite stores and continue to secure PropertyLoop checkout."
        path="/marketplace/cart"
      />
      <Navbar />
<Stage back={{ to: "/marketplace", label: "Marketplace" }} title="Your *cart*" body={count === 0 ? "Nothing here yet. Browse the marketplace to add something." : `${count} ${count === 1 ? "item" : "items"} from ${itemsByStore.length} ${itemsByStore.length === 1 ? "store" : "stores"}`}>{count > 0 && <button type="button" onClick={() => { if (window.confirm("Remove every item from your cart?")) clear(); }} className={stageGhost}><Trash2 className="h-4 w-4" aria-hidden="true" /> Clear cart</button>}</Stage>

      <main className="page py-8 lg:py-12">
        

        

        {count === 0 ? (
          <div className="rounded-[28px] bg-tile p-12 text-center">
            <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white border border-line text-ink-3">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="font-heading font-bold text-ink text-xl">
              Your cart is empty
            </h2>
            <p className="text-ink-2 text-sm mt-2 max-w-md mx-auto">
              Products you add from any storefront land here. Head to the marketplace and start browsing.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/marketplace"
                className="h-11 px-6 rounded-full bg-stage text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-black transition-colors"
              >
                Browse marketplace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/marketplace/products"
                className="h-11 px-6 rounded-full border border-line bg-white text-ink text-sm font-semibold hover:border-primary hover:text-primary transition-colors"
              >
                See all products
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* ─── Items ─────────────────────────────────────────── */}
            <section className="lg:col-span-2 space-y-6">
              {itemsByStore.map((group) => (
                <div
                  key={group.storeSlug}
                  className="rounded-[28px] bg-tile overflow-hidden"
                >
                  <div className="px-6 py-4 border-b border-line flex items-center justify-between flex-wrap gap-2">
                    <Link
                      to={`/store/${group.storeSlug}`}
                      className="inline-flex items-center gap-2 font-heading font-bold text-ink text-sm hover:text-primary transition-colors"
                    >
                      <StoreIcon className="h-4 w-4" />
                      {group.storeName}
                    </Link>
                    <p className="text-ink-2 text-xs">
                      {group.items.length}{" "}
                      {group.items.length === 1 ? "item" : "items"} ·{" "}
                      <span className="font-bold text-ink">
                        {naira(group.subtotal)}
                      </span>
                    </p>
                  </div>
                  <ul className="divide-y divide-line">
                    {group.items.map((it) => (
                      <li
                        key={it.productId}
                        className="px-6 py-5 flex gap-4 items-start"
                      >
                        <Link
                          to={`/store/${it.storeSlug}/product/${it.productId}`}
                          className="h-20 w-20 shrink-0 rounded-2xl overflow-hidden border border-line"
                        >
                          <img
                            src={it.image}
                            alt={it.name}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link
                            to={`/store/${it.storeSlug}/product/${it.productId}`}
                            className="font-heading font-bold text-ink text-sm hover:text-primary transition-colors line-clamp-2"
                          >
                            {it.name}
                          </Link>
                          {it.options && Object.keys(it.options).length > 0 && (
                            <p className="text-ink-3 text-xs mt-1">
                              {Object.entries(it.options)
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(" · ")}
                            </p>
                          )}
                          <p className="font-heading font-bold text-ink text-sm mt-2">
                            {naira(it.priceNaira)}
                          </p>

                          <div className="mt-3 flex items-center gap-3">
                            <div className="inline-flex items-center rounded-full border border-line overflow-hidden">
                              <button
                                aria-label="Decrease"
                                onClick={() =>
                                  setQuantity(it.productId, it.quantity - 1)
                                }
                                className="h-8 w-8 inline-flex items-center justify-center hover:bg-black/5"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-8 text-center text-xs font-bold text-ink">
                                {it.quantity}
                              </span>
                              <button
                                aria-label="Increase"
                                onClick={() =>
                                  setQuantity(it.productId, it.quantity + 1)
                                }
                                className="h-8 w-8 inline-flex items-center justify-center hover:bg-black/5"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <button
                              onClick={() => removeItem(it.productId)}
                              className="inline-flex items-center gap-1 text-xs text-ink-2 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="h-3 w-3" />
                              Remove
                            </button>
                          </div>
                        </div>
                        <p className="shrink-0 font-heading font-bold text-ink text-sm">
                          {naira(it.priceNaira * it.quantity)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>

            {/* ─── Summary ───────────────────────────────────────── */}
            <aside className="lg:col-span-1">
              <div className="lg:sticky lg:top-24 rounded-[28px] bg-tile p-6">
                <h2 className="font-heading font-bold text-ink text-lg">
                  Order summary
                </h2>

                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between text-ink-2">
                    <dt>Subtotal</dt>
                    <dd className="font-semibold text-ink">
                      {naira(quote?.subtotal ?? subtotal)}
                    </dd>
                  </div>
                  <DeliveryLines quote={quote} waiting={amount()} />
                  <div className="flex items-center justify-between text-ink-2">
                    <dt>Platform fee</dt>
                    <dd className="font-semibold text-ink">
                      {amount(quote?.platformFee)}
                    </dd>
                  </div>
                  <div className="h-px bg-line my-2" />
                  <div className="flex items-center justify-between">
                    <dt className="font-heading font-bold text-ink text-base">
                      Total
                    </dt>
                    <dd className="font-heading font-bold text-ink text-xl">
                      {amount(quote?.total)}
                    </dd>
                  </div>
                </dl>

                {error && (
                  <p role="alert" className="mt-4 text-sm text-red-600">
                    {error}{" "}
                    <button onClick={retry} className="font-semibold underline">
                      Try again
                    </button>
                  </p>
                )}

                <button
                  onClick={() => navigate("/marketplace/checkout")}
                  className="mt-6 w-full h-12 rounded-full bg-stage text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-black transition-colors"
                >
                  Checkout securely
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="mt-2 text-[11px] text-ink-3 text-center">
                  Powered by Paystack · 3-D Secure
                </p>

                <ul className="mt-5 space-y-3 text-xs text-ink-2">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                    <span>
                      You pay securely with Paystack. If something goes wrong, report it from your order page.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Truck className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                    <span>
                      Each store sets its own delivery price and delivers your order. Have a discount code? Add it at checkout.
                    </span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MarketplaceCart;
