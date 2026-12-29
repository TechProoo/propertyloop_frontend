import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Store as StoreIcon,
  Package,
  ShoppingBag,
  Wallet,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Check,
  Star,
  TrendingUp,
  Percent,
  ArrowLeft,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import Seo from "../components/Seo";
import { useAuth } from "../context/AuthContext";
import { toast } from "../lib/toast";
import ProductForm from "../components/marketplace/ProductForm";
import StoreForm from "../components/marketplace/StoreForm";
import PayoutBank from "../components/marketplace/PayoutBank";
import paymentsService from "../api/services/payments";
import { SPRING } from "../lib/formKit";
import marketplaceService, {
  type ProductWithStore,
  type MarketplaceOrder,
  type VendorEarningsSummary,
} from "../api/services/marketplace";
import type { Storefront } from "../data/storefronts";

const ORDER_LABEL = {
  delivered: { text: "Delivered", tone: "bg-green-50 text-green-700" },
  waiting: { text: "Paid, to deliver", tone: "bg-amber-50 text-amber-700" },
  DISPUTED: { text: "Buyer reported a problem", tone: "bg-red-50 text-red-700" },
  REFUNDED: { text: "Refunded", tone: "bg-red-50 text-red-700" },
  partRefund: { text: "Partly refunded", tone: "bg-amber-50 text-amber-700" },
};

const orderLabel = (o: MarketplaceOrder) => {
  if (o.status === "DISPUTED") return ORDER_LABEL.DISPUTED;
  if (o.status === "REFUNDED")
    return (o.refundedNaira ?? o.total) < o.total ? ORDER_LABEL.partRefund : ORDER_LABEL.REFUNDED;
  return ORDER_LABEL[o.delivered ? "delivered" : "waiting"];
};

const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

type Tab = "storefront" | "products" | "orders" | "earnings";

/* ─── Page ───────────────────────────────────────────────────────────────── */

const MarketplaceVendorDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("storefront");
  const [store, setStore] = useState<Storefront | null>(null);
  const [loading, setLoading] = useState(true);

  const [products, setProducts] = useState<ProductWithStore[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [editing, setEditing] = useState<ProductWithStore | null>(null);
  const [adding, setAdding] = useState(false);
  const [fresh, setFresh] = useState("");

  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [ordersLoaded, setOrdersLoaded] = useState(false);

  /** Only true once we have asked and found none, so nobody is nagged by mistake. */
  const [needsBank, setNeedsBank] = useState(false);
  const [earnings, setEarnings] = useState<VendorEarningsSummary | null>(null);

  useEffect(() => {
    marketplaceService
      .getMyStore()
      .then((s) => setStore(s))
      .catch(() => setStore(null))
      .finally(() => setLoading(false));
    paymentsService
      .getBankAccount()
      .then((a) => setNeedsBank(!a))
      .catch(() => {});
  }, []);

  /** Keeps the "Your store is empty" note right without a reload. */
  const countProducts = (change: number) =>
    setStore((s) => s && { ...s, productsCount: Math.max(0, (s.productsCount ?? 0) + change) });

  const loadProducts = () => {
    marketplaceService
      .myProducts()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setProductsLoaded(true));
  };

  useEffect(() => {
    if (tab === "products" && store && !productsLoaded) loadProducts();
    if (tab === "orders" && !ordersLoaded) {
      marketplaceService
        .vendorOrders()
        .then((r) => setOrders(r.items))
        .catch(() => setOrders([]))
        .finally(() => setOrdersLoaded(true));
    }
    if (tab === "earnings" && !earnings) {
      marketplaceService.vendorEarnings().then(setEarnings).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, store]);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = useMemo(
    () => [
      { id: "storefront", label: "Storefront", icon: <StoreIcon className="h-4 w-4" /> },
      { id: "products", label: "Products", icon: <Package className="h-4 w-4" /> },
      { id: "orders", label: "Orders", icon: <ShoppingBag className="h-4 w-4" /> },
      { id: "earnings", label: "Earnings", icon: <Wallet className="h-4 w-4" /> },
    ],
    [],
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f0eb]">
        <Navbar />
        <div className="flex items-center justify-center py-40">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#f5f0eb]">
      <Seo
        title="Vendor dashboard · PropertyLoop Marketplace"
        description="Manage your storefront, products, orders and earnings."
        path="/marketplace/vendor"
      />
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 lg:px-10 py-10">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1.5 text-text-secondary text-xs hover:text-primary transition-colors mb-5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Marketplace
        </Link>

        <header className="flex items-center gap-4 mb-8">
          {store?.logo ? (
            <img
              src={store.logo}
              alt=""
              className="h-14 w-14 rounded-2xl object-cover border border-border-light"
            />
          ) : (
            <span className="h-14 w-14 rounded-2xl bg-primary/10 text-primary inline-flex items-center justify-center">
              <StoreIcon className="h-6 w-6" />
            </span>
          )}
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary-dark tracking-tight truncate">
              {store?.name || `${user?.name ?? "Your"}'s store`}
            </h1>
            <p className="text-text-secondary text-sm">
              {store ? store.category : "Set up your storefront to start selling"}
            </p>
          </div>
        </header>

        {store && needsBank && tab !== "earnings" && (
          <div className="mb-6 rounded-[24px] bg-[#0b1d13] text-white p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="flex-1 text-[15px]">
              <b className="font-heading">Add your bank details.</b> We need them to pay you when you sell.
            </p>
            <button
              onClick={() => setTab("earnings")}
              className="h-11 px-6 rounded-full bg-[#a3e635] text-[#12301c] text-[15px] font-heading font-bold hover:brightness-110 transition"
            >
              Add bank details
            </button>
          </div>
        )}

        {store && store.productsCount === 0 && tab !== "products" && (
          <div className="mb-6 rounded-[24px] bg-white border border-border-light p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="flex-1 text-[15px] text-text-secondary">
              <b className="font-heading text-primary-dark">Your store is empty.</b> Buyers see “Opening soon” until you add a product.
            </p>
            <button
              onClick={() => {
                setTab("products");
                setAdding(true);
              }}
              className="h-11 px-6 rounded-full bg-primary text-white text-[15px] font-heading font-bold hover:bg-primary-dark transition"
            >
              Add a product
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto mb-6 border-b border-border-light">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                tab === t.id
                  ? "border-primary text-primary"
                  : "border-transparent text-text-secondary hover:text-primary-dark"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* ─── Storefront ───────────────────────────────────────────── */}
        {tab === "storefront" && (
          <StoreForm store={store} onSaved={setStore} />
        )}

        {/* ─── Products ─────────────────────────────────────────────── */}
        {tab === "products" && (
          <div>
            {!store ? (
              <EmptyNeedsStore onGo={() => setTab("storefront")} />
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-text-secondary text-sm">
                    {productsLoaded
                      ? `${products.length} ${products.length === 1 ? "product" : "products"}`
                      : "Loading…"}
                  </p>
                  <button
                    onClick={() => setAdding(true)}
                    className="group h-12 pl-5 pr-2 rounded-full bg-primary text-white text-[15px] font-heading font-bold inline-flex items-center gap-3 hover:bg-primary-dark active:scale-95 transition-all"
                  >
                    Add product
                    <span className="w-9 h-9 rounded-full bg-[#a3e635] text-[#12301c] grid place-items-center transition-transform duration-300 group-hover:rotate-90">
                      <Plus className="h-5 w-5" />
                    </span>
                  </button>
                </div>

                {!productsLoaded ? (
                  <div className="flex justify-center py-16">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-16 bg-white/60 rounded-3xl border border-border-light">
                    <Package className="h-8 w-8 text-text-subtle mx-auto mb-2" />
                    <p className="font-heading font-bold text-primary-dark">
                      No products yet
                    </p>
                    <p className="text-text-secondary text-sm mt-1">
                      Add your first product to appear in the marketplace.
                    </p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <AnimatePresence mode="popLayout">
                    {products.map((p, i) => (
                      <motion.div
                        key={p.id}
                        layout
                        initial={{ opacity: 0, y: 26, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ ...SPRING, delay: Math.min(i, 8) * 0.04 }}
                        className={`flex gap-3 rounded-[24px] bg-white p-3 transition-shadow duration-700 ${
                          p.id === fresh ? "ring-2 ring-[#a3e635] shadow-[0_14px_34px_rgba(31,111,67,0.18)]" : ""
                        }`}
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-20 w-20 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-heading font-bold text-primary-dark text-sm line-clamp-1">
                            {p.name}
                          </p>
                          <p className="text-text-subtle text-xs">{p.category}</p>
                          <p className="font-heading font-bold text-primary-dark text-sm mt-1">
                            {naira(p.priceNaira)}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            {!p.inStock && (
                              <span className="text-[10px] font-bold text-red-600">
                                Out of stock
                              </span>
                            )}
                            <button
                              onClick={() => setEditing(p)}
                              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                            >
                              <Pencil className="h-3 w-3" /> Edit
                            </button>
                            <button
                              onClick={async () => {
                                if (!window.confirm(`Remove "${p.name}"?`)) return;
                                try {
                                  await marketplaceService.deleteProduct(p.id);
                                  setProducts((prev) =>
                                    prev.filter((x) => x.id !== p.id),
                                  );
                                  countProducts(-1);
                                  toast.success("Product removed.");
                                } catch {
                                  toast.error("Couldn't remove.");
                                }
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-text-secondary hover:text-red-600"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                    </AnimatePresence>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ─── Orders ───────────────────────────────────────────────── */}
        {tab === "orders" && (
          <div>
            {!ordersLoaded ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 bg-white/60 rounded-3xl border border-border-light">
                <ShoppingBag className="h-8 w-8 text-text-subtle mx-auto mb-2" />
                <p className="font-heading font-bold text-primary-dark">
                  No orders yet
                </p>
                <p className="text-text-secondary text-sm mt-1">
                  Paid orders containing your products will show up here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-2xl border border-border-light bg-white p-4"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <p className="font-heading font-bold text-primary-dark text-sm">
                          {o.orderNumber}
                        </p>
                        <p className="text-text-subtle text-xs">
                          {o.buyerName} · {o.city}, {o.state} ·{" "}
                          {new Date(o.placedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          orderLabel(o).tone
                        }`}
                      >
                        {orderLabel(o) === ORDER_LABEL.delivered && <Check className="h-3 w-3" />}
                        {orderLabel(o).text}
                      </span>
                    </div>
                    <ul className="mt-3 space-y-1.5">
                      {o.items.map((it) => (
                        <li
                          key={it.productId}
                          className="flex items-center gap-2 text-xs text-text-secondary"
                        >
                          <img
                            src={it.image}
                            alt=""
                            className="h-7 w-7 rounded-md object-cover"
                          />
                          <span className="text-primary-dark font-medium">
                            {it.name}
                          </span>
                          <span>× {it.quantity}</span>
                          <span className="ml-auto font-semibold text-primary-dark">
                            {naira(it.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs text-text-secondary">
                      {[...new Set(o.items.map((it) => it.recommendedBy).filter(Boolean))].map((agent) => (
                        <span key={agent} className="block mb-1">
                          Sent by agent <span className="text-primary-dark font-medium">{agent}</span>
                        </span>
                      ))}
                      Deliver to:{" "}
                      <span className="text-primary-dark font-medium">
                        {o.address}, {o.city}
                      </span>{" "}
                      · {o.buyerPhone}
                      {o.notes && <span className="block mt-1">Buyer's note: {o.notes}</span>}
                    </p>
                    {orderLabel(o) === ORDER_LABEL.partRefund && (
                      <p className="mt-1 text-sm text-amber-700">
                        {naira(o.refundedNaira ?? 0)} of this order went back to the buyer.
                      </p>
                    )}
                    {!o.delivered && [ORDER_LABEL.DISPUTED, ORDER_LABEL.REFUNDED].includes(orderLabel(o)) && (
                      <p className="mt-1 text-sm text-red-700">
                        {o.status === "DISPUTED"
                          ? "Our team is looking into it. Hold on to this order until you hear from us."
                          : "The buyer was refunded. Do not send this order."}
                      </p>
                    )}
                    {o.yourShareNaira !== undefined && o.status !== "REFUNDED" && (
                      <p className="mt-1 text-xs text-text-secondary">
                        You get{" "}
                        <span className="text-primary-dark font-semibold">{naira(o.yourShareNaira)}</span>
                        {!!o.yourDeliveryNaira && `, with ${naira(o.yourDeliveryNaira)} for delivery`}
                      </p>
                    )}
                    {o.delivered === false && orderLabel(o) === ORDER_LABEL.waiting && (
                      <DeliveredButton
                        orderId={o.id}
                        onDone={() =>
                          setOrders((all) => all.map((x) => (x.id === o.id ? { ...x, delivered: true } : x)))
                        }
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ─── Earnings ─────────────────────────────────────────────── */}
        {tab === "earnings" && (
          <div className="space-y-6">
            <PayoutBank onSaved={() => setNeedsBank(false)} />
            {!earnings ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: "Net earnings",
                      value: naira(earnings.netNaira),
                      icon: <Wallet className="h-5 w-5" />,
                      hint: earnings.deliveryNaira
                        ? `Includes ${naira(earnings.deliveryNaira)} for delivery`
                        : "After commission",
                    },
                    {
                      label: "Gross sales",
                      value: naira(earnings.grossNaira),
                      icon: <TrendingUp className="h-5 w-5" />,
                      hint: `${earnings.lineItems} items sold`,
                    },
                    {
                      label: "Commission",
                      value: naira(earnings.commissionNaira),
                      icon: <Percent className="h-5 w-5" />,
                      hint: "PropertyLoop's share",
                    },
                    {
                      label: "Paid orders",
                      value: String(earnings.orders),
                      icon: <ShoppingBag className="h-5 w-5" />,
                      hint: "Lifetime",
                    },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="rounded-2xl border border-border-light bg-white p-5"
                    >
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary mb-3">
                        {c.icon}
                      </span>
                      <p className="font-heading font-bold text-primary-dark text-xl">
                        {c.value}
                      </p>
                      <p className="text-text-secondary text-xs mt-0.5">
                        {c.label}
                      </p>
                      <p className="text-text-subtle text-[11px] mt-1 flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        {c.hint}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </main>

      <AnimatePresence>
      {(adding || editing) && (
        <ProductForm
          initial={editing ?? undefined}
          categories={[...new Set(products.map((p) => p.category))]}
          onClose={() => {
            setAdding(false);
            setEditing(null);
          }}
          onSaved={(saved) => {
            if (!editing) countProducts(1);
            setProducts((prev) =>
              prev.some((p) => p.id === saved.id)
                ? prev.map((p) => (p.id === saved.id ? saved : p))
                : [saved, ...prev],
            );
            setFresh(saved.id);
          }}
        />
      )}
      </AnimatePresence>

      <Footer />
    </div>
    </MotionConfig>
  );
};

function EmptyNeedsStore({ onGo }: { onGo: () => void }) {
  return (
    <div className="text-center py-16 bg-white/60 rounded-3xl border border-border-light">
      <StoreIcon className="h-8 w-8 text-text-subtle mx-auto mb-2" />
      <p className="font-heading font-bold text-primary-dark">
        Set up your storefront first
      </p>
      <p className="text-text-secondary text-sm mt-1">
        You need a storefront before you can add products.
      </p>
      <button
        onClick={onGo}
        className="mt-4 h-10 px-5 rounded-full bg-primary-dark text-white text-xs font-bold hover:bg-black transition-colors"
      >
        Go to storefront setup
      </button>
    </div>
  );
}

/** Asks once more before telling the buyer, because it can't be undone. */
function DeliveredButton({ orderId, onDone }: { orderId: string; onDone: () => void }) {
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    try {
      await marketplaceService.markDelivered(orderId);
      toast.success("Marked as delivered. We've told the buyer.");
      onDone();
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? "That did not save. Please try again.");
      setBusy(false);
    }
  };

  if (!sure) {
    return (
      <button
        onClick={() => setSure(true)}
        className="mt-3 h-11 px-5 rounded-full bg-primary text-white text-sm font-heading font-bold hover:bg-primary-dark transition-colors"
      >
        Mark as delivered
      </button>
    );
  }
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <p className="w-full text-sm text-primary-dark">Has the buyer received it? We will tell them it was delivered.</p>
      <button onClick={send} disabled={busy} className="h-11 px-5 rounded-full bg-primary text-white text-sm font-heading font-bold disabled:opacity-60">
        {busy ? "Saving…" : "Yes, delivered"}
      </button>
      <button onClick={() => setSure(false)} disabled={busy} className="h-11 px-5 rounded-full border border-border-light text-primary-dark text-sm font-semibold">
        Not yet
      </button>
    </div>
  );
}

export default MarketplaceVendorDashboard;
